# LLM Workbench — shared spec

Every order's notes point here. The skeleton (`llm_workbench_skeleton.html`) is the
design; this file fixes the details two orders must agree on.

## The model (llama2.c format, version 0 "legacy")

File = 7 little-endian int32 header, then float32 tensors in this exact order:

| field | shape (row-major) | name in `weights` |
|---|---|---|
| header | dim, hidden_dim, n_layers, n_heads, n_kv_heads, vocab_size, seq_len | (config) |
| token embedding | vocab × dim | `tokenEmbedding` |
| attention RMSNorm | layers × dim | `rmsAtt` |
| wq | layers × dim(out) × dim(in) | `wq` |
| wk | layers × kvDim × dim | `wk` |
| wv | layers × kvDim × dim | `wv` |
| wo | layers × dim × dim | `wo` |
| FFN RMSNorm | layers × dim | `rmsFfn` |
| w1 | layers × hidden × dim | `w1` |
| w2 | layers × dim × hidden | `w2` |
| w3 | layers × hidden × dim | `w3` |
| final RMSNorm | dim | `rmsFinal` |
| (legacy RoPE tables, skipped) | 2 × seq_len × head_size/2 | — |
| classifier (only if vocab_size < 0 in the header) | vocab × dim | `wcls` |

* `vocab_size` negative in the header = separate classifier follows; positive = the
  classifier IS the token embedding (`wcls === tokenEmbedding`, same array).
* `headSize = dim / nHeads`, `kvDim = dim * nKvHeads / nHeads`, `kvMul = nHeads / nKvHeads`.
* Every matrix is stored `[out][in]`: `out[i] = Σ_j W[i*in + j] * x[j]`.
* All `weights` entries are `Float32Array` views covering every layer; layer `l` of
  `wq` starts at `l*dim*dim`, of `wk` at `l*kvDim*dim`, of `w1` at `l*hidden*dim`, etc.

## The forward pass (one token at position `pos`)

```
x = tokenEmbedding[token]
for each layer l:
  xb = rmsnorm(x, rmsAtt[l])                    rmsnorm: w * x / sqrt(mean(x²) + 1e-5)
  q = wq[l]·xb ; k = wk[l]·xb ; v = wv[l]·xb    k, v go into the cache at (l, pos)
  RoPE on q (all dim) and k (kvDim): for i = 0,2,4…: hd = i % headSize,
      f = 1 / 10000^(hd/headSize), a = pos*f,
      (x[i], x[i+1]) -> (x[i]cos a - x[i+1]sin a, x[i]sin a + x[i+1]cos a)
  per head h (kv head h / kvMul): score[t] = q_h · k_t / sqrt(headSize), t = 0..pos
      softmax over t, xb_h = Σ_t score[t] · v_t
  x += wo[l]·xb
  xb = rmsnorm(x, rmsFfn[l])
  hb = silu(w1[l]·xb) * (w3[l]·xb)              silu(z) = z / (1 + e^-z)
  x += w2[l]·hb
x = rmsnorm(x, rmsFinal) ; logits = wcls·x
```

## Tokenizer (llama2.c tokenizer.bin)

int32 `max_token_length`, then per token: float32 score, int32 byte length, bytes.
Pieces are raw bytes (UTF-8 for text pieces). Special ids: 0 `<unk>`, 1 `<s>` (BOS), 2 `</s>` (EOS).
Byte fallback pieces `<0x00>`…`<0xFF>` sit at ids 3…258 when present.

Encoding follows llama2.c `encode()`: optional BOS; a dummy-prefix `" "` token only if
`" "` is in the vocab; each UTF-8 code point looked up whole, else its bytes as
`byte + 3` (only when byte fallback exists, otherwise id 0); then repeatedly merge the
adjacent pair whose concatenated piece exists with the highest score; optional EOS.
Decoding follows llama2.c `decode()`: after BOS a leading space is stripped; a piece
`<0xXX>` is that single byte. Decoding returns BYTES; callers stream them through a
`TextDecoder` so multi-byte characters split across tokens come out whole.

## Runners

`createCpuRunner(model)` and `createGpuRunner(model)` return the same shape:
`{ kind, seqLen, forward(token, pos) -> Promise<Float32Array>, reset(), destroy() }`
(`seqLen` = the model's context length; `generate()` stops there).
`forward` must be called with pos = 0, 1, 2… in order after `reset()`. The returned
array has `vocabSize` logits and may be reused by the next call: copy it to keep it.

## Generation

Prompt = BOS + encodeText(prompt). Positions 0…n-1 feed the prompt (the next token is
forced from the prompt); after that the sampler picks. Stop when the sampler returns
BOS (1), when `maxTokens` new tokens exist, when pos reaches `seqLen`, or when
`shouldStop()` is true. `stoppedBy` is one of `'bos' | 'maxTokens' | 'context' | 'user'`.

## The built-in model

Two `<template>` elements outside every module: `#embedded-model` (base64 model.bin,
`data-name`, `data-prompt`) and `#embedded-tokenizer` (base64 tokenizer.bin). A tiny
byte-level Shakespeare model (dim 128, 4 layers, 4 heads, 2 KV heads, vocab 259, context 256).

## Test handle

`window.__app` (built by MAIN) holds every export listed in MAIN's stub, plus
`ready`, which is `true` once boot has finished (GPU tried, built-in model loaded, page wired).

---

# Job 2 — Qwen3.5 GGUF models (stage 1: reading, tokenizer, chat, CPU engine)

The workbench reads a llama.cpp `.gguf` file directly. There is no converted copy: the
same file keeps working in llama.cpp / Lantern. Only `qwen35` (Qwen3.5 dense: 0.8B, 2B,
4B, 9B…) is supported in this job; MoE (`qwen35moe`) and IQ formats come later.
Answer keys: `ref_qwen35.py` (NumPy float32, matches llama.cpp 19/19 + 24/24 on the
real 0.8B) and `llama-tokenize`; the probe carries their numbers.

## GGUF (v2, v3), little-endian

`"GGUF"`, u32 version, u64 tensor count, u64 key/value count; each KV = string key,
u32 type, value (types 0 u8, 1 i8, 2 u16, 3 i16, 4 u32, 5 i32, 6 f32, 7 bool,
8 string, 9 array = u32 elem type + u64 count + elems, 10 u64, 11 i64, 12 f64; a
string is u64 length + UTF-8). Then per tensor: string name, u32 ndim, u64 × ndim
shape (`ne0` first = the row length), u32 ggml type, u64 offset relative to the data
start. Data starts at the header end rounded up to `general.alignment` (default 32).

`openGguf(file)` reads the header only, in slices (first 16 MB, growing ×4 if needed;
the real 0.8B header is 10.9 MB because of its 248k-word vocabulary). Result:
`{ version, meta, tensors: [{ name, shape, type, typeName, offset (absolute), bytes }], dataStart, file }`.

A matrix with shape `[nIn, nOut]` is `nOut` rows of `nIn` weights; row r starts at
weight `r * nIn`. `out[r] = Σ_i row_r[i] · x[i]`.

## Weight formats and the padded layout (`QUANT`)

| type id | name | weights/block | GGUF bytes/block | padded bytes/block |
|---|---|---|---|---|
| 0 | F32 | 1 | 4 | 4 |
| 1 | F16 | 1 | 2 | 2 (tensor padded to 4) |
| 8 | Q8_0 | 32 | 34 | **36** |
| 12 | Q4_K | 256 | 144 | 144 |
| 13 | Q5_K | 256 | 176 | 176 |
| 14 | Q6_K | 256 | 210 | **212** |

`repackTensor(type, ggufBytes)` copies each block to a 4-byte boundary (lossless, the
padding bytes are zero) so the GPU can read blocks as u32 words. Everything after
loading works on the padded layout. `dequantRow(type, data, elemOff, n, out, outOff)`
unpacks n weights from weight elemOff (both whole blocks). Formulas are ggml's
(`dequantize_row_q4_K` etc.); `QTYPES[id]` = `{ id, name, be, bb, pb, ok }`.

## Model object for a GGUF

`STORE.model = { format: 'gguf', arch: 'qwen35', config, gguf }` where `config =
qwenConfig(gguf)`: `dim, nLayers, ff, nHeads, nKvHeads, headDim, rotDims, sections,
ropeBase, eps, convKernel, ssmState, ssmGroups, ssmHeads, ssmInner, fullEvery,
vocabSize, seqLen (context, capped at 4096), keyDim, valDim, convDim, recurrent[l]
(true = DeltaNet layer), ropePos[j] (true = rotary pair j turns with the position),
tied (no output.weight: the output head is token_embd), nParams`.
Opening a GGUF reads no weights. Weights are read when a runner is built:
`loadQwenWeights(gguf, onProgress)` -> `{ config, tensors: Map(name -> { name, type,
shape, data: padded Uint8Array }) }`, onProgress(bytesDone, bytesTotal) as it reads.
A llama2.c model keeps its old shape (`{ config, weights }`, no `format`).

## The Qwen3.5 forward pass (one token at position pos)

Exactly `ref_qwen35.py`. Layer l is a Gated DeltaNet layer when `(l+1) % fullEvery != 0`,
otherwise gated full attention. `rms(x, w) = x / sqrt(mean(x²) + eps) * w`.

```
x = token_embd[token]
per layer: h = rms(x, attn_norm); x += deltanet(h) or attention(h); h = rms(x, post_attention_norm)
           x += ffn_down · (silu(ffn_gate·h) * (ffn_up·h))
logits = (output or token_embd) · rms(x, output_norm)
deltanet: qkv = attn_qkv·h (convDim); z = attn_gate·h (valDim); beta = sigmoid(ssm_beta·h);
          g = softplus(ssm_alpha·h + ssm_dt.bias) * ssm_a          (per value head)
          causal conv (kernel 4) over the last 3 qkv vectors + this one, weights ssm_conv1d[ch][4], then silu
          q, k = first keyDim, next keyDim, split in ssmGroups heads of ssmState; v = rest, ssmHeads heads
          q, k L2-normalised per head (x / sqrt(Σx² + eps))
          per value head vh (q, k head = vh % ssmGroups): S = S * exp(g); d = (v - kᵀS) * beta;
          S += k ⊗ d; o = (qᵀS) / sqrt(ssmState)         (S is ssmState × ssmState, [key][value])
          o = rms(o, ssm_norm) per head * silu(z); out = ssm_out · o
attention: q|gate = attn_q·h, per head [headDim q, headDim gate]; k = attn_k·h; v = attn_v·h
          q, k = rms(·, attn_q_norm / attn_k_norm) per head, then partial NEOX RoPE on the first
          rotDims of each head: pair j = (j, j + rotDims/2), angle = (ropePos[j] ? pos : 0) · base^(-2j/rotDims)
          scores over 0..pos / sqrt(headDim), softmax, · v (kv head = head / (nHeads/nKvHeads))
          out = attn_output · (heads * sigmoid(gate))
```

`reset()` clears the DeltaNet state and the convolution history (attention caches need no
clearing: positions restart at 0).

## Tokenizer (`BPE_TOKENIZER`) and text (`TEXT_CODEC`)

`buildBpeTokenizer(meta)` -> `{ kind: 'bpe', vocabSize, eos, specials, stopIds, … }`:
GPT-2 byte-level BPE with the qwen35 pre-tokenizer regex, merges by rank; control tokens
(types 3, 4) match whole in the text. Stop ids: eos plus `<|im_end|>` and `<|endoftext|>`.
No BOS is added. A llama2.c tokenizer has no `kind`.

`TEXT_CODEC` is the only place that knows both kinds:
* `textEncode(tokenizer, text)` -> ids: llama2.c = `encodeText(tok, text, { bos: true })`, bpe = `bpeEncode(tok, text)`.
* `pieceBytes(tokenizer, prev, id)` -> bytes: llama2.c = `decodePiece(tok, prev, id)`, bpe = `bpeDecodePiece(tok, id)`.
* `stopReason(tokenizer, id)` -> `''` | `'bos'` | `'eos'`: llama2.c: `'bos'` when id is BOS (1); bpe: `'eos'` when id is in stopIds.

## Chat format (`CHAT_FORMAT`)

`chatPrompt(messages, { thinking })` renders the GGUF's own jinja template for plain text
messages with the generation prompt:
`<|im_start|>{role}\n{content trimmed}<|im_end|>\n` per message, then
`<|im_start|>assistant\n` + (`thinking` ? `<think>\n` : `<think>\n\n</think>\n\n`).

## Generation changes

`generate()` uses `TEXT_CODEC`: `promptTokens = textEncode(tokenizer, prompt)`; an empty
result throws `Error('The prompt is empty.')`; it stops when `stopReason(tokenizer, next)`
is not empty, with that value as `stoppedBy` (the stop token is not added to `tokens` or
`text`). `stoppedBy` is one of `'bos' | 'eos' | 'maxTokens' | 'context' | 'user'`.
llama2.c behaviour is unchanged.

## STORE, runners

* `STORE` gains `format: 'llama2c' | 'gguf'` and `chat: boolean` (true for a GGUF chat
  model), set by every load. A GGUF load sets `prompt` to `'What is the capital of France?'`,
  `bytes` to the file size, `source: 'file'`, `name` the file name.
* `loadModelFiles(files)`: any file whose name ends in `.gguf` (any case) is a GGUF model
  (the largest such file is used; other files are ignored). An unsupported architecture or
  format throws a plain Error and leaves STORE untouched.
* `getRunner(kind, onProgress?)`: for a GGUF, `'cpu'` builds `createQwenCpuRunner(await
  loadQwenWeights(STORE.model.gguf, onProgress))` once per model version (cache the
  promise); `'gpu'` rejects with `Error('The GPU engine for Qwen3.5 is not built yet: use
  the CPU engine.')` (stage 2 replaces this).
* `canRun(kind)` -> boolean: `'cpu'` = a model is loaded; `'gpu'` = `GPU.device` exists and
  the model is a llama2.c model (stage 2 adds GGUF).

## Page (ids are fixed here)

* `#fileInput` accepts `.bin,.gguf`. The note under it names both kinds.
* `#chatRow` (in the Generate panel, a `.row`) holds `#chatMode` (checkbox, checked by
  default, label "Chat format") and `#thinkMode` (checkbox, unchecked, label "Let it think
  first"). It is shown only when `STORE.chat` is true.
* `UI_MODEL` dispatches `document` event `'workbench:model'` after every successful load;
  `UI_RUN` listens and re-syncs: the engine select (`gpu` option disabled when
  `!canRun('gpu')`, value moved to `cpu`) and `#chatRow`.
* A chat run (STORE.chat and `#chatMode` checked) sends `chatPrompt([{ role: 'user',
  content: #prompt }], { thinking: #thinkMode.checked })` and `#output` shows the reply only.
  Otherwise `#output` shows the prompt then the continuation (as before).
* While the weights load, `#stats` reads `Reading the weights… NN%`.
* `#stats` names `'eos'` as "the model finished its answer".
* Self-test with a GGUF loaded and `!canRun('gpu')`: `#testOut` starts with `SKIPPED — `.

---

# Job 3 — Qwen3.5 on the GPU (stage 2)

Same math as the CPU engine (Job 2 "The Qwen3.5 forward pass"), float32 on the GPU. Drafts that already
pass against the CPU engine and NumPy on the tiny model and the real 0.8B: `job2_drafts/gpu.js`.

## Weights on the GPU (`QWEN_GPU_LOAD`)

`uploadQwenWeights(gguf, onProgress)` -> `Map(name -> { buf, type, shape })`: every tensor in file order,
read in slices of whole blocks (≤ 64 MB, a multiple of 4 blocks), each slice repacked (`repackTensor`) and
written into that tensor's own GPU buffer (STORAGE | COPY_DST) at the padded offset. Nothing is kept in page
memory. A tensor in a format `qwenGpuFormat` does not know throws `Error` naming the tensor and the format
before any buffer is made; a tensor bigger than `maxStorageBufferBindingSize` throws naming both sizes. Any
failure destroys what was made. onProgress(bytesDone, bytesTotal) after each slice.

## Kernels (`QWEN_GPU_QUANT`, `QWEN_GPU_OPS`)

`qwenGpuFormat(type)` -> `{ be, wpb, ipb }` or null: weights per block, u32 words per padded block, matvec
work items per block. F32 / F16 / BF16 are taken 4 weights at a time (be 4); Q8_0 be 32 wpb 9; Q4_K be 256
wpb 36; Q5_K be 256 wpb 44; Q6_K be 256 wpb 53.
`wgslQuantMatvec(type)`: bindings 0 weights (array<u32>) · 1 x · 2 y · 3 {cols, rows, outOff, posStride, acc}
· 4 Step {pos, token}; one 64-thread workgroup per row, dispatch (min(rows, 65535), ceil(rows / 65535));
`y[outOff + pos*posStride + r] = (acc ? y : 0) + row_r · x`.
`wgslQuantEmbed(type)`: bindings 0 weights · 1 out · 2 Step · 3 {dim}; out = row `token`, dispatch ceil(dim/64).
`wgslQwenOps()` -> `{ rmsnorm, conv, l2norm, delta, gatednorm, qkrope, scores, softmax, mix, swiglu }`;
every uniform is 8 u32 words, eps an f32 in its slot. Each source lists its bindings at its top.

## Runner (`QWEN_GPU`)

`createQwenGpuRunner(model, onProgress)` -> Promise of the runner contract (`kind: 'gpu'`). model = a GGUF
`STORE.model`. Weights through `uploadQwenWeights`; RoPE cos/sin table built in JS (float64, stored f32);
DeltaNet state and convolution history in GPU buffers, cleared by `reset()` (and once at build); attention
K/V caches `seqLen × kvDim` per attention layer. One command buffer per token; logits copied to one reusable
MAP_READ buffer and returned in one reusable Float32Array. `destroy()` frees every buffer, weights included.
Head size above 512 is refused.

## Wiring

* `getRunner('gpu', onProgress)` for a GGUF = `createQwenGpuRunner(STORE.model, onProgress)`, cached like
  the llama2.c GPU runner. `canRun('gpu')` = `!!GPU.device` for any model.
* `compareRunners(model, tokens)` for a GGUF model (`model.format === 'gguf'`) compares
  `createQwenCpuRunner(await loadQwenWeights(model.gguf))` with `createQwenGpuRunner(model)`; same result shape.
* Self-test with a GGUF: `dropRunners()` first (frees the cached copies), then the first 6 ids of
  `textEncode(STORE.tokenizer, #prompt)`; allowed difference `2e-2` (Qwen scores run to ±30; llama2.c keeps
  `5e-3`). PASS / FAIL text as before. `SKIPPED — ` only without a GPU.


---

# Job 4 — Qwen3.5 mixture of experts (the 35B-A3B layout, 'qwen35moe') and IQ4_XS / IQ4_NL

* `qwenConfig` accepts `qwen35moe` (keys under that prefix) and adds `moe, nExperts, nExpertsUsed, ffExpert, ffShared,
  expertScale, mtpLayers`; `nLayers` excludes the MTP (next-token prediction) blocks, which are stored but not run;
  `attention.recurrent_layers` (array) overrides the every-4th pattern when present.
* Feed-forward of a MoE layer (llama.cpp build_moe_ffn with SOFTMAX gating, norm_w = true): router scores
  `ffn_gate_inp · h` (F32), softmax, the `nExpertsUsed` most likely (lowest index wins ties), their probabilities divided by
  their sum (times expertScale when set and not 1); per chosen expert e: `down_e · (silu(gate_e · h) * (up_e · h))` from the
  stacked tensors `ffn_{gate,up,down}_exps` ([cols, rows, nExperts], expert e = rows e*rows ..), or one `ffn_gate_up_exps`
  (gate rows first, then up). Shared expert: `down_shexp · (silu(gate_shexp · h) * (up_shexp · h)) * sigmoid(ffn_gate_inp_shexp · h)`.
  Sum of all added to x. Checked: NumPy == llama.cpp on an F32 tiny MoE (29/29, 40/40, max diff 0.002).
* IQ4_XS (type 23, 256 per block, 136 bytes): f16 d, u16 scales_h, 4 bytes scales_l, 128 bytes qs; sub-block ib of 32:
  ls = (scales_l nibble ib) | (2 bits of scales_h << 4), dl = d * (ls - 32), y = dl * KIQ4[nibble]. IQ4_NL (type 20, 32 per
  block, 18 bytes -> 20 padded): f16 d, 16 bytes qs, y = d * KIQ4[nibble]. KIQ4 = ggml kvalues_iq4nl.

# Job 5 — speed (the GPU engine rebuilt around fewer, batched steps)

Measured on the RTX 3500 Ada with the 4B: 475 steps/word -> 307; prompt 44 -> 210 tokens/s; writing 43 -> ~51 words/s
(GPU time 20.5 -> 14.6 ms with 16 threads per row). Modules: QWEN_GPU_QUANT (per-format unpack library), QWEN_GPU_MATVEC
(merged matvec, 1 or 16 tokens), QWEN_GPU_MATMUL (tiled 16-token matmul, expert rows), QWEN_GPU_OPS / _ATTN / _PICK (layer
steps), QWEN_GPU_PLAN (the step list), QWEN_GPU_AHEAD (run-ahead writing), QWEN_GPU (the runner).

* Step is a 16-byte STORAGE buffer {pos (position of token 0), nt (tokens in this batch), 0, 0}; every kernel reads it.
* Activations are token-major ([t * length]) for up to QWEN_GPU_BATCH = 16 tokens. Matrices that read the same input run
  as one step writing segments of one buffer `fo` (offsets aligned to 64 floats): DeltaNet [attn_qkv, attn_gate, ssm_beta,
  ssm_alpha]; attention [attn_q, attn_k, attn_v]; dense FFN [ffn_gate, ffn_up]; MoE [ffn_gate_inp, gate_shexp, up_shexp,
  ffn_gate_inp_shexp].
* One-token steps: 16 threads per row (the output head 32); 16-token steps: the tiled matmul (64 rows per workgroup, x in
  workgroup memory) when cols % 256 == 0.
* Runner additions: `prefill(tokens, pos0)` -> scores after the last token (batches of 16), `runAhead(first, pos, maxNew,
  onToken)` (greedy; the GPU's argmax feeds the next step, batches of 4 queued two ahead), `configure({ lanes, matmul })`,
  `timeGpu(reps, keep)`, `batch`, `parts()`, `dispatches()`, `steps()`.
* `generate()`: one prefill() call for the prompt when the runner has it (`promptMs` in the result); at temperature 0 and a
  runner with runAhead(), every word after the first comes from runAhead(); stoppedBy as before.
* `GPU` gains `features` (of 'subgroups', 'shader-f16', 'timestamp-query', turned on when offered) and `subgroupMax`.

# Job 6 — sampling on the GPU, and the system check

## Sampling on the GPU (QWEN_GPU_SAMPLE, QWEN_GPU_AHEAD, QWEN_GPU, GENERATE)
Run-ahead writing (Job 5) now works at any temperature. generate() samples the first word after the prompt on the page
with sampleToken as before, then calls runner.runAhead(token, pos, maxNew, onToken, sample) with
sample = { temperature, topp, rng } when temperature > 0 (null at temperature 0: the argmax, as in Job 5). Each word
uses one rng() value, in order, so the words are the same as page sampling of the same scores (the probe checks this).
- wgslQwenSampleOps() -> { smpE, smpPick }, uniform P = { n: u32, invT: f32, topp: f32, cut: f32 } (cut = (1 - topp) / (n - 1)
  when 0 < topp < 1, else topp = 1 and cut = 0).
- smpE (dispatch 256, after argmaxA): global max from argmaxA's 256 maxima; pr[i] = exp((l_i - max) * invT); zs[wg] =
  the workgroup's sum. smpPick (one workgroup of 256): Z = sum of zs; u = rnd[(step.pos + 1) % 64].
  Top-p (0 < topp < 1): S(x) = sum of pr >= x, searched over the bit patterns of pr (positive floats order like their
  bits), 8 ways per round. theta = the largest x >= bits(cut * Z) with S(x) > topp * Z (the cut itself if none);
  w = the largest x >= theta with S(x) > u * S(theta); the token is the lowest index with pr == w.
  Otherwise the first index (in index order) whose running sum passes u * Z; n - 1 if none.
  Then tok[0] = token, ring[step.pos + 1] = token, step.pos += 1 (as argmaxB).
- The runner adds buffers pr (vocab), zs (256), rnd (64) and the uniform; runAhead writes the batch's rng() values into
  rnd before each submit.

## Sizes (QWEN_GPU_SIZE)
qwenGpuBuffers(config, tb) -> { f: {name: floats}, per: {conv, mem, k, v}, seg } is the GPU engine's buffer list and
createQwenGpuRunner builds exactly it; qwenGpuSizeOf(n) = max(16, ceil(4n / 16) * 16) bytes. qwenGpuNeed(config,
tensors, tb) -> { weights, work, total, perToken }: total equals runner.bytes (weights + every storage buffer + the
16-byte step + the vocab*4 read-back; uniforms not counted). perToken: weight bytes read for one new word (one embedding
row unless tied; expert tensors at nExpertsUsed / nExperts).

## System check (SYS_PROBE, MODEL_SCAN, SYS_FOLDERS, UI_SYSTEM)
- probeGpuMemory(target, onStep): 256 MB test buffers (or the GPU's binding limit) made one by one; each is read once,
  then all are read together (at least 1 GB) and timed. Stops at the target ('reached'), an out-of-memory or
  validation error ('oom' / 'limit'), a lost device ('lost'), or a read rate under 70% of the best ('slow': the driver
  is moving memory out to system memory). Returns { usable, reached, readGBs, stop, steps }; frees everything.
- scanModelFiles(files): header only, largest first; reasons for files that cannot run (not GGUF, mmproj, other
  architecture, formats the workbench cannot unpack). modelRoom(e) = need * 1.04 + 256 MB.
  pickBestModel(entries, { usable, readGBs }): fits = room <= usable; best = the fitting model with the most weights
  (then bits per weight) on the GPU; else the smallest runnable model on the CPU. wps = readGBs * 0.4 / perToken.
- SYS_FOLDERS: folders picked with showDirectoryPicker are kept in IndexedDB ('llm-workbench' / 'folders') and read
  (two levels down) for *.gguf; permission is asked on a click. Browsers without it use <input webkitdirectory>; so does
  a browser that refuses the picker or the storage (the panel then shows why and reveals #sysPickWrap).
- UI_SYSTEM: the "This computer" panel (#systemPanel): #sysInfo, #btnSysFolder / #sysPickWrap (#sysFolderInput),
  #btnSysCheck, #sysFolders + #btnSysForget, #sysList (.sys-item, .best, .off with .nm .meta .nt and a Use button),
  #sysMsg. runSystemCheck reads the files, measures GPU memory up to what the largest runnable model needs (kept in
  localStorage per GPU for 7 days; the Check button measures again), lists every model, then loads the best one and
  selects its engine. At start-up it runs by itself when every remembered folder is already readable.

# Job 7 — 2/3-bit formats, the context length, tuning per GPU

## Formats (QUANT_GRIDS, QUANT_LOW, QUANT, QWEN_GPU_QUANT_LOW, QWEN_GPU_QUANT, QWEN_GPU_LOAD, QWEN_GPU_SIZE)
Q2_K (10), Q3_K (11), IQ2_XXS (16), IQ2_XS (17), IQ3_XXS (18), IQ3_S (21) and IQ2_S (22) are unpacked as ggml's
dequantize_row_* does (checked bit for bit against ggml and gguf-py). QTYPES marks them ok.
- Padded blocks: Q2_K 84 (as stored), Q3_K 110 -> 112 (two bytes at the end). The five IQ types keep the f16 d in
  bytes 0-1, leave 2-3 empty and move the rest of the block to byte 4 (QUANT_LOW_GAP): 68, 76, 100, 112, 84 bytes.
- Grids: quantGrid(type) -> Uint8Array of the format's grid (IQ2: 8 weights per entry, 256 / 512 / 1024 entries; IQ3: 4
  per entry, 256 / 512), decoded from a packed u16-per-entry table. The sign byte of IQ2_XXS / IQ2_XS / IQ3_XXS is the
  7 stored bits plus a parity bit (even number of minus signs).
- CPU: dequantLowBlock(type, u, base, out, y, f16) for one padded block; dequantRow calls it.
- GPU: a tensor of an IQ type starts with its grid (QTYPES[type].pre bytes = quantGrid(type).length), written once by
  uploadQwenWeights; the blocks follow. wgslQuantLow(type, w, s) -> [helpers, unp, deq] skips the grid itself
  (G = pre / 4 words), so every kernel shape works unchanged: a block is 16 work items of 16 weights. qwenGpuNeed counts
  pre. QWEN_GPU_QUANT_FMT: Q2_K [256, 21, 16, 4], Q3_K [256, 28, 16, 4], IQ2_XXS [256, 17, 16, 4], IQ2_XS [256, 19, 16, 4],
  IQ3_XXS [256, 25, 16, 4], IQ3_S [256, 28, 16, 4], IQ2_S [256, 21, 16, 4]. Shared WGSL adds sg4 (sign mask -> ±1) and ks7.
- IQ1_S, IQ1_M and the 32-weight Q4_0 / Q4_1 / Q5_0 / Q5_1 stay unsupported (named in the refusals).

## Context length (MODEL_STORE, RUNNER_CACHE, UI_RUN, MARKUP, MODEL_SCAN, UI_SYSTEM)
- qwenConfig still starts at min(context_length, 4096). setContext(n) sets STORE.model.config.seqLen to 256 ..
  modelContextMax() (a GGUF's context_length; a llama2.c model keeps its own); the caller drops runners.
- #ctxSel in the run settings: 2,048 .. 262,144 up to the model's limit plus the length in use; changing it calls
  setContext, dropRunners and showModel. Disabled while busy and for llama2.c models. #maxTokens max is 262,144.
- The CPU engine takes the set context, at most RUNNER_CACHE_CPU_CONTEXT = 8,192 (its K/V live in page memory).
- System check: probe target = the largest runnable model's room + 4 GB (at most 64 GB). pickBestModel gives each
  fitting entry ctx = the longest of 4K / 8K / 16K / 32K (capped at the file's own limit) whose room still fits;
  loading the best (or Use) sets that context.

## Tuning per GPU (QWEN_GPU_TUNE, RUNNER_CACHE)
qwenGpuTune(runner, perToken) times one word (runner.timeGpu(6)) at 16, 32 and 8 threads per weight row, keeps the
fastest (16 on a tie), resets the runner and stores { adapter, gbs = perToken / time } in localStorage
('llm-workbench.engine-rate'); runner.tuned = { lanes, ms, gbs, tried }. getRunner('gpu') tunes every new GGUF runner.
qwenGpuRate() gives the stored GB/s for this GPU; pickBestModel's speed estimate uses it (mem.engineGBs) when known,
else readGBs * 0.4.

## Job 7b — real MoE headers
- llama.cpp writes feed_forward_length only when the model has a plain intermediate_size; a pure MoE such as
  Qwen3.5-35B-A3B has none. qwenConfig: ff defaults to 0; for a MoE, missing expert_feed_forward_length,
  expert_count and expert_shared_feed_forward_length are read off ffn_up_exps (or ffn_gate_up_exps / 2) and ffn_up_shexp.
  The GPU act buffer is tb * max(ff, ffShared, 1).
- qwenGpuUnused(config, tensor): blocks numbered >= config.nLayers (MTP layers) are never run; uploadQwenWeights(g,
  onProgress, skip) leaves them off the GPU (createQwenGpuRunner passes it) and qwenGpuNeed does not count them.

# Job 8 — context memory: half-precision K/V, costs in the context picker, guards

## Half-precision K/V cache (QWEN_GPU_ATTN, QWEN_GPU_SIZE, QWEN_GPU)
- qwenGpuKvHalf(config): config.kvHalf when it is a boolean, else seqLen > QWEN_GPU_KV_HALF_FROM (4,096). The default
  context keeps f32; longer ones store K and V as f16 pairs packed in u32 words (WGSL pack2x16float / unpack2x16float),
  half the memory, as llama.cpp's default f16 cache does.
- wgslQwenAttnOps(half): qkrope binds kc / vc as u32 when half; the rope'd K values are staged in a second workgroup
  array and packed in pairs after a barrier, V likewise from hb. scores reads two K values per word; attnmix reads the
  word holding element i and picks .x or .y by i's parity. Offsets stay in elements; the word is element / 2 (headDim
  and kvDim are even).
- qwenGpuBuffers: per attention layer k and v are seqLen * kvDim / 2 words when half, so qwenGpuNeed and runner.bytes
  agree. createQwenGpuRunner builds the attention ops with wgslQwenAttnOps(qwenGpuKvHalf(c)).
- Accuracy (tiny dense and MoE models, f16 against the CPU's f32): logits within 1e-2, the same argmax at every
  prompt position, the same 40 greedy tokens.

## Measured GPU memory (SYS_PROBE, UI_SYSTEM)
- probeGpuMemory times each step over at least 2 GiB of reads (a single short pass right after a pause catches the
  clocks low), and a reading under 70% of the best is timed twice more (50 ms apart) before it counts as 'slow'.
- sysProbeSave(mem) / sysProbeSaved() keep the last measurement per GPU in localStorage 'llm-workbench.gpu-memory.v2'
  for 7 days (older 'llm-workbench.gpu-memory' entries came from the twitchier probe and are ignored).
  sysProbeCeiling() = the saved usable bytes when that check stopped before its target (a real limit), else 0.
- UI_SYSTEM uses these accessors.

## The context picker and guards (MODEL_SCAN, RUNNER_CACHE, UI_RUN, UI_SYSTEM)
- modelRoomAt(config, tensors, seqLen) = modelRoom of qwenGpuNeed at that context; pickBestModel's context choice uses it.
- #ctxSel options read "32,768 · 13.6 GB": the GPU memory the loaded GGUF needs at that length (fmtBytes of
  qwenGpuNeed(...).total). With the GPU engine selected and a known ceiling, a length needing more than it is disabled
  and reads "· too big" (the length in use never is). Changing #engine rebuilds the options.
- Generate on the GPU: when the loaded GGUF at its context needs more than the ceiling, #stats carries a warning
  ("⚠ needs … but the GPU holds … at full speed: the rest runs from system memory, slowly. Lower the context.") while it
  runs and after.
- RUNNER_CACHE_CPU_BYTES = 4 GiB: getRunner('cpu') refuses a GGUF file larger than that (every weight would sit in the
  tab's memory) with an error naming the file and its size; the self-test prints "SKIPPED: … too big for the CPU engine
  in a browser tab." instead of building a CPU runner.
- The "This computer" Use button picks the GPU for a model that fits, and also for a GPU-runnable model over 4 GiB.

# Job 9 — 8-bit matrix kernels, fitting by the measured memory

## 8-bit matrix kernels (QWEN_GPU_INT_ITEMS, QWEN_GPU_INT, QWEN_GPU_PLAN, QWEN_GPU, QWEN_GPU_SIZE, GPU_DEVICE)
- The kernel lab on an RTX A5000 Laptop: rounding x to 8-bit integers in blocks of 32 and multiplying 4 weights at a time with
  dot4I8Packed runs 4-6x faster on IQ3_S / IQ2_S experts, 2.3x on Q4_K and 1.2-1.9x on Q6_K / Q8_0 than the float kernels.
- GPU.dot4: navigator.gpu.wgslLanguageFeatures has 'packed_4x8_integer_dot_product'. GPU.subgroupMin: adapter.info.subgroupMinSize.
  GPU.intDot (default true) is the page-wide switch; a model's config.intDot, when a boolean, decides for its runner. The
  runner's opt.intDot = GPU.dot4 && that choice; configure({ intDot }) rebuilds the step lists; runner.intDot() reports it.
- wgslQ8 (one step per vector, category 'x to 8 bits'): blocks of 32; d = max|x| / 127 (f32), q = round(x / d) (round half to
  even); xq = 8 packed words per block, xd = vec4(d, sum q[0..15], sum q[16..31], 0). 256 threads = 8 blocks per workgroup.
- Formats (qwenGpuIntFormat: be, wpb, ipb items per block, grid words): Q8_0 (32, 9, 1), Q4_K (256, 36, 4: a 64-weight
  sub-block pair per item), Q6_K (256, 53, 8), IQ3_S (256, 28, 8, 512-word grid), IQ2_S (256, 21, 8, 2048-word grid).
  An item returns its share of the dot product as f32 (wgslIntItem). IQ signs are applied to the packed grid bytes
  (isgn: bytes are nonzero and below 128, so negation never carries); Q6_K's -32 offset and Q4_K's minimum use xd's sums.
- wgslIntGroup(types, lanes, shuffle): one token, 1-4 matrices on the same x (the float group's uniform layout), bindings
  xq, xd, yv, m, st, weights. Threads per row (qwenGpuIntLanes): 16, or 8 when a row has 16 items or fewer. shuffle (row
  sums by subgroupShuffleXor) when the device has subgroups and subgroupMin >= 32, else workgroup memory.
- wgslIntExperts(type, { lanes, shuffle, grid, loops }): every token of the step (dispatch z = tokens), so prompts read
  through the 8-bit experts too. The narrow down shape (16 items or fewer) uses 8 threads per row and, for IQ types, the grid
  copied into workgroup memory with 2 row groups per workgroup (the lab's winners).
- Plan: one-token groups split into 8-bit and float parts (types without an 8-bit kernel, e.g. the F32 router, stay
  float); experts use 8 bits whenever their type has a kernel. The 8-bit copy is reused while only matrix steps (and
  topk, which writes only sel) follow; any other step forgets it. Prompt batches keep the tiled float kernels for dense
  matrices.
- qwenGpuBuffers adds xq (n/4 words) and xd (n/8 floats) for n = the largest one-token input or a step's expert inputs.
- Accuracy: on the same x the 8-bit kernels match the float kernels to ~1e-7 when x is exact in 8 bits (all five formats,
  mixed groups, both expert shapes, two tokens, workgroup and shuffle sums). A whole model matches a CPU run that rounds x the
  same way (engineCheckQ8) to ~1e-7 (dense tiny model; the MoE to 0.6%: a rounding tie can land the other way). The tiny
  models' random weights amplify the rounding itself (scores move up to 13% from full precision); real models are checked
  against llama.cpp's reference.

## The self-test (QWEN_CPU, ENGINE_CHECK, UI_RUN)
- createQwenCpuRunner(model, { q8: { on(type), round(x, cols) } }) rounds x before matrices on() accepts; engineCheckQ8()
  rounds exactly as wgslQ8 (f32 scale, half to even) for the 8-bit types.
- compareRunners: the float pass (GPU float kernels vs CPU), then, when the runner has 8-bit kernels, the 8-bit pass (GPU vs
  a CPU runner with engineCheckQ8) with int = { maxAbsDiff, sameArgmax, fromFloat }. The self-test passes only when both
  passes stay within the limit with the same top choice; it also prints how far 8-bit x moves the scores from full precision.

## Fitting by the measured memory (SYS_PROBE, MODEL_SCAN, UI_RUN)
- probeGpuMemory: after the first slow 256 MB step it frees that buffer and goes on in SYS_PROBE_FINE (64 MB) steps until
  one is slow again.
- SYS_PROBE_SLACK = 1.5%: the measurement moves about that much between runs (13.0 and 13.25 GB on one laptop an hour apart,
  while a 13.1 GB model ran with nothing spilled). sysProbeRoom(usable) = usable * 1.015.
- modelRoom(entry) = need (the 4% + 256 MB margin is gone: the measurement already leaves out what the browser and the screen
  hold). modelFits(room, usable) = room <= sysProbeRoom(usable); pickBestModel and its context choice use it; a model that
  needs more than usable but fits reads "just fits".
- #ctxSel on the GPU: over sysProbeRoom(ceiling) -> disabled, "· too big"; over the ceiling alone -> "· tight". #stats warns
  "⚠ needs …, just over the … the GPU last held at full speed: if writing is slow, lower the context." for a tight length.

# Job 9b — the self-test's 8-bit check

- Two 8-bit runs cannot be held to each other on a real model. On Qwen3.5-0.8B, moving the CPU's own 8-bit scale by one
  part in 8 million (the GPU's division may differ from the CPU's in the last bit) moves its scores by 0.36-0.41 at the
  first positions: about 8 of 222,208 rounded values per token sit that close to a rounding boundary, and the model magnifies
  their flips. The tiny models (no such outliers) still hold the GPU's 8-bit path to the CPU's (engineCheckQ8) in the probe.
- engineCheckIntKernels(types) (ENGINE_CHECK): for each 8-bit type, random blocks (d = 0.01) and x exact in 8 bits; the group
  kernel at 16 and 8 threads per row and the expert kernel in both layouts, two tokens, with the runner's subgroup setting,
  against the float kernels. -> [{ type, name, err }] (err about 1e-7 when right).
- compareRunners: int = { kernels (engineCheckIntKernels of the model's 8-bit types), fromFloat, sameArgmax (positions whose
  top choice matches the CPU's) }. The self-test passes when the float pass passes and every kernel err <= 1e-4
  (UI_RUN_SELF_TEST_LIMIT_INT); how far 8-bit moves the prompt's scores and the top-choice count are reported.

# Job 10 — the wrong-GPU hint, 8-bit or float per GPU

## GPU_HINT, GPU_DEVICE, UI_MODEL, UI_SYSTEM, MARKUP, STYLES
- On Windows, Chrome runs WebGPU on the adapter it uses for everything else (on a laptop usually the integrated graphics)
  and ignores powerPreference; chrome://flags/#force-high-performance-gpu (Enabled, Relaunch) moves all of Chrome to the
  high-performance GPU. A page can neither open a chrome:// address nor change a flag, so the workbench says how.
- GPU.vendor / GPU.architecture come from the adapter info. gpuIntegrated(vendor, arch): Intel without hpg / hpc /
  alchemist / battlemage in the architecture (gen-12lp, xe-lpg: integrated; xe-hpg: Arc).
- gpuHintState(): records this adapter in localStorage 'llm-workbench.gpus-seen' ({ name: { integrated, readGBs (best
  sysProbeSaved rate), at, dismissed } }) and returns { here, integrated, windows, other (fastest-reading non-integrated
  adapter seen), ratio, dismissed }.
- uiGpuHint(state): #gpuHint (under the header) shows for integrated graphics on Windows until "Don't show again for this
  GPU": "Chrome is running this page on <here>, integrated graphics." + either "This browser has also run it on <other>,
  which reads memory about N× faster." (N shown from 1.5) or "If this computer also has an NVIDIA or AMD graphics card, the
  page can run on that instead.", then three steps (copy GPU_HINT_FLAG, paste it and press Enter, set "Force
  high-performance GPU" to Enabled and press Relaunch) with "Copy the address". uiModelBadge and the system check (after a
  memory measurement) call it.

## QWEN_GPU_TUNE
- After the threads-per-row choice, a runner with its 8-bit kernels on times one word with them off; the faster stays.
  runner.tuned gains intDot and tried8 = [8-bit ms, float ms] (null when 8-bit was not on). On an RTX A5000 Laptop the
  8-bit kernels took 18.3 ms per word against 27.2; on its Intel UHD 372 against 317.

# Job 11 — grouped attention, rotary positions for images

## Grouped attention (QWEN_GPU_ATTN, QWEN_GPU_PLAN, QWEN_GPU_SIZE, QWEN_GPU)
- On the RTX A5000 Laptop each 1,000 tokens of context added 3.70 ms per word on the 35B (16 query heads on 2 K/V heads).
  scores ran one thread per key with a strided serial dot, reading every key once per query head; the mix ran one thread
  per (head, dim) over every key.
- qwenGpuAttnShape(config) = { grp: query heads per K/V head; kt: keys per scores tile (64, halved until kt * grp <= 256);
  kc: keys per mixing chunk (64, or the next multiple of 64 that keeps a context to 128 chunks); ch: chunks in the context }.
- scores: workgroup (key tile, K/V head, token), 256 threads. 32 dims at a time of the tile's keys (consecutive threads,
  consecutive dims; rows padded to 33 floats) and of the group's query heads go to workgroup memory; thread (key, head)
  adds them up. A K/V head's keys are read once for all its query heads. Dispatch (ceil((pos + nt) / kt), nkv, tb).
- softmax: unchanged.
- mixpart: workgroup (chunk of kc keys, K/V head, token), thread = dim, one running sum per head of the group; the weights of
  64 keys x grp heads sit in workgroup memory. Writes mixp[t][head][chunk][dim] for the chunks token t reached.
  mixsum: thread (head, dim) adds chunks 0 .. (pos + t) / kc and applies the sigmoid gate. Dispatch (ceil(nh * hd / 64), tb).
- qwenGpuBuffers: mixp = tb * nHeads * ch * headDim floats (models with attention layers). An op may carry div: a 'pos'
  dispatch is ceil((pos + nt) / div), default 64. The GPU engine takes head sizes up to 256 (every Qwen3.5 uses 256).
- Accuracy: the four steps against a float64 reference to ~1e-7 (f32 and f16 caches; 1, 3, 4, 8 and 16 query heads per K/V
  head; head sizes 48 to 256; contexts crossing chunks).

## Rotary positions for images (QWEN_MODEL, QWEN_CPU, QWEN_GPU, QWEN_GPU_ATTN, QWEN_GPU_AHEAD, QWEN_GPU_SIZE)
- Qwen3.5 uses llama.cpp's interleaved M-RoPE (IMROPE). Rotary pair j belongs to axis ropeAxis[j], from s = j % ropeSd
  (ropeSd = the sum of rope.dimension_sections): s % 3 == 1 and s < 3 * sec[1] -> 1 (row); s % 3 == 2 and s < 3 * sec[2] -> 2
  (col); s % 3 == 0 and s < 3 * sec[0] -> 0 (time); else 3 (none: position 0). config.ropePos[j] = ropeAxis[j] < 3.
- A text token at rotary position p has (p, p, p). Image tokens (llama.cpp mtmd, the Qwen3-VL merger): a grid of nx x ny
  merged patches starting at p0 gives token i (p0, p0 + floor(i / nx), p0 + i % nx); the text after it continues at
  p0 + max(nx, ny). So the cache slot runs ahead of the rotary position by nx * ny - max(nx, ny) per image.
- qwenRopeAngles(c, p, cos, sin): p a number or [time, row, col]. qwenRopeTable(c): pos * base^(-2j/rot) for every pair
  and position < seqLen (the GPU's cs buffer; a pair on axis 3 reads position 0).
- Runners: forward(token, pos, rp) and prefill(tokens, pos0, { rope }): pos is the cache slot; rp / rope[i] is a number or
  [t, h, w]; null means slot - shift. setRopeShift(n) sets the shift for tokens given without a position (writing after the
  last image); reset() sets it to 0. Set it after a prompt whose positions were given.
- GPU step record (qwenGpuStepBytes(tb) = 16 + 16 * tb bytes): pos, nt, shift, 0, then per token (time, row, col, 1) when its
  position was given, zeros otherwise. qkrope reads it and picks each pair's position. Run-ahead writes its first token's
  record (ctx.stepAt(q): the shift, no given positions); argmaxB / smpPick move pos only.
- Accuracy: qwenRopeAngles matches llama.cpp's ggml_rope_multi (IMROPE, Qwen3.5-0.8B's sections [11, 11, 10, 0]) to 1e-7 on
  text and image positions. On the tiny models GPU and CPU agree with an image span (one token at a time, prefill,
  run-ahead after the shift; f32 within 1e-4, f16 within 2e-3).

# Job 12 — reading images (Qwen3.5 mmproj)

Qwen3.5 models read images through a separate GGUF, the "mmproj" (llama.cpp's projector type "qwen3vl_merger", the
same tower as Qwen3-VL). Lantern needs pasted images in its chat; the workbench gets the whole path: the file, the
tower on the GPU (CPU as reference), the image's tokens in the prompt, and paste / drop / pick in the run panel.
The math follows transformers' Qwen3_5VisionModel; preprocessing and token positions follow llama.cpp's mtmd.

## The file (VISION_MODEL)
- general.architecture "clip", clip.has_vision_encoder, clip.projector_type (or clip.vision.projector_type)
  "qwen3vl_merger". clip.vision.*: embedding_length (dim), feed_forward_length, block_count, attention.head_count,
  attention.layer_norm_epsilon, patch_size (16), spatial_merge_size (2, required), image_mean / image_std,
  image_min_pixels / image_max_pixels (default 8 and 4096 image tokens of 32 x 32 pixels), is_deepstack_layers
  (any true: refused, Qwen3.5 text models have no deepstack).
- Tensors: v.patch_embd.weight and .weight.1 (the two temporal kernels [kx, ky, ch, dim]; a still image is both frames,
  so the kernels are added), v.patch_embd.bias, v.position_embd.weight (side x side learned positions, float32),
  v.blk.N.{ln1, ln2}.{weight, bias}, attn_qkv / attn_out / ffn_up / ffn_down .{weight, bias}, v.post_ln (optional
  v.pre_ln), mm.0 and mm.2 {weight, bias}. outDim = mm.2.bias length: the text model's width.

## Preprocessing (VISION_PREP), as llama.cpp's dyn_size preprocessor, float32 arithmetic
- Size: f = patch * merge = 32. w' = max(f, roundHalfEven(w / f) * f), same for h. If w' h' > maxPixels:
  beta = sqrt(h w / maxPixels), h' = max(f, floor(h / beta / f) * f), w' likewise; else if below minPixels:
  beta = sqrt(minPixels / (h w)), h' = ceil(h beta / f) * f, w' likewise. A user cap (image detail, in tokens) lowers
  maxPixels. Matches llama.cpp's token grid for 1x1 up to 4000x3000 (probe).
- Resize: Pillow's bicubic (a = -0.5), separable, horizontal then vertical, 22-bit fixed-point weights, as llama.cpp's
  resize_pillow; bit-equal to Pillow (probe). Then v / 255, (v - mean) / std.
- Patches in llama.cpp's order: 2 x 2 blocks row by row, inside a block row by row; a patch's values [ch][ky][kx].
  Positions (row, col) per patch. Position embeddings: the side x side grid as is, or ggml's bilinear resize with
  aligned corners, then the same order. Image tokens: nx = w' / 32 by ny = h' / 32, row by row.
- decodeImageRgb: createImageBitmap without colour conversion; transparent parts over white.

## The tower (VISION_CPU reference, VISION_GPU_OPS + VISION_GPU)
- x = patches . patchW + bias + position embeddings; per block: LayerNorm, qkv (+ bias), 2-D rotary on q and k
  (pair p of a head, p < headDim / 2, turns with the halves headDim / 2 apart: by row for p < headDim / 4, by column
  after, angle = pos * 10000^(-2j / (headDim / 2)), j = p or p - headDim / 4), full attention (scale 1/sqrt(headDim)),
  out (+ bias), residual, LayerNorm, up (+ bias), GELU tanh form, down (+ bias), residual. Post LayerNorm, 4 neighbouring
  patches concatenated (4 dim), mm.0 (+ bias), GELU erf form (transformers' merger; llama.cpp uses tanh), mm.2 (+ bias).
- GPU: wgslVisionGemm (64 x 64 tiles, 4 x 4 per thread; f16 weights kept as pairs in u32, f32 for F32 files, other
  types unpacked to f16; bias, GELU and residual fused), wgslVisionNorm, wgslVisionRope (heads laid out [q,k,v][head][n][hd],
  q pre-scaled), wgslVisionAttn (one query per thread, online softmax over key tiles in workgroup memory). One submit per
  block. encode -> float32 [tokens][outDim] read back.
- llama.cpp itself differs from transformers by ~1e-3 here: its conv_2d rounds the pixels and kernels to f16 and its
  CPU GELU uses an f16 table. The workbench matches transformers (CPU 4e-7, GPU 1e-5 at Qwen3.5's real widths: 1152 wide,
  16 heads of 72, 4304 FFN) and lands within ~1.3e-3 of llama.cpp.

## Image tokens in the prompt (CHAT_FORMAT, VISION_CHAT, GENERATE, QWEN_GPU, QWEN_CPU)
- Chat content may be OpenAI-style parts: { type: 'text', text } and { type: 'image' | 'image_url' }; an image is
  CHAT_IMAGE = '<|vision_start|><|image_pad|><|vision_end|>' (the Qwen3.5 template). chatImages(messages) lists the image
  sources; encodeImage(source, { maxTokens, engine }) reads STORE.vision's weights once and encodes on the GPU when there
  is one.
- visionPromptInput: text tokens take rotary position = count so far; each <|image_pad|> becomes the image's n tokens at
  (p, p + row, p + col) and p moves on by max(nx, ny); shift = slots - p (Job 11). Same tokens, positions and next
  position as llama.cpp's mtmd (probe against 0.8B).
- generate({ images }) builds that input, sets the shift, and gives prefill(tokens, 0, { rope, embeds }) or
  forward(token, pos, rope, embed) the rows. GPU: a token id 0x80000000 + i takes row i of the batch's img buffer
  (qwenGpuStepFill writes it), so the embedding step copies the image row instead of the table row.

## Page (MODEL_STORE, MODEL_SCAN, UI_SYSTEM, UI_MODEL, UI_VISION, UI_RUN)
- Load model files: an mmproj picked with the model, or alone after it, becomes STORE.vision when its outDim equals the
  model's width (the one sharing most name parts first); alone without a fitting model it says why. A folder check loads
  the matching mmproj from the folder with the model. Loading only an mmproj keeps the built engines.
- The run panel (chat models): paste images into the prompt (Ctrl+V), drop them anywhere on the page, or "Add image…";
  thumbnails (canvas) with size and token count, × to remove. Image detail: 256 / 576 / 1,024 (default) / 2,048 / 4,096
  tokens per image. A run reads new images first ("Reading image… block k of n") and reports "n images as t tokens in s".

# Job 13 — the image reader, faster and lighter

On the RTX A5000 Laptop with the 35B-A3B mmproj (27 blocks, 1152 wide, 16 heads of 72): 256 image tokens 0.59 s,
1,024 tokens 2.63 s, 3,072 tokens 17.5 s (648 ms per block: attention grows with the square of the patches); reading the
0.84 GB file and putting it on the GPU 15.4 s (about 55 MB/s, against 460 MB/s for the text model).

## Kernels (VISION_GPU_OPS, VISION_GPU_ATTN)
- wgslVisionGemm: still 64 x 64 tiles of 256 threads, now 4 consecutive rows x 4 consecutive outputs per thread; the 16
  inputs of a step sit in workgroup memory input-major (rows of 17 vec4), so each step reads one vec4 of x and one of w for
  16 multiply-adds (was 8 scalar reads).
- wgslVisionAttention(HD) (new module VISION_GPU_ATTN; replaces wgslVisionAttn): for HD a multiple of 4, 128 queries per
  workgroup, one per thread, q and the running output held as HD / 4 vec4 registers; keys come kt at a time through
  workgroup memory (as many as fit in 16 KB, at most 32: 16 for HD 72); the kt scores of a tile are written out in full
  (no loops over HD or over the tile), the running max and sum rescale once per tile. Other HD: the plain kernel
  (wgslVisionAttnPlain). visionAttnGroup(HD): queries per workgroup (128 or 64).
- On SwiftShader the real-width 2-block tower went from 65.4 s to 12.4 s for 252 patches; matrices and attention match
  float64 to ~1e-6 (probe vision_fast).

## Reading and memory (VISION_MODEL, VISION_GPU, VISION_CHAT, UI_VISION, UI_RUN)
- loadVisionWeights reads the file front to back in 64 MB pieces (opts.piece) and cuts the tensors out of them.
- createVisionGpu compiles every pipeline it needs at once, in parallel. release() frees the work buffers; encodeImage
  calls it after every image. encode(prep, onLayer, { timing }) submits each step alone and books its time to matrices,
  attention, norms or rotary (run.timing). VISION_STATE.ms = { read, gpu } of the last load.
- visionGpuNeed(config, tensors, tokens) = { weights (matrices f16, f32 in an F32 file; vectors f32; the summed patch
  kernel f32; position embeddings stay on the CPU) = the GPU copy's bytes, work (buffers for that many image tokens) }.
- visionReaderPlan(gpu, seqLen): when the GPU runs the model and model + reader weights need more than sysProbeRoom of the
  measured full-speed memory, the reader is read onto the GPU for each image and freed after (keep: false), so the model
  keeps full speed; otherwise it stays. The image note says which; the context list adds "+ N images" or "images read each
  time" to each length.

# Job 14 — conversations

Until Job 13 each Generate read its whole prompt from nothing. A chat re-sends every earlier turn, and the RTX A5000 Laptop
reads a prompt at 196 tokens/s (35B-A3B), so re-reading a conversation costs seconds per turn. Qwen3.5's DeltaNet layers
carry a running memory that cannot be rewound, so keeping a prompt means keeping copies of that memory.

## The chat template (CHAT_FORMAT)
chatPrompt(messages, opts) is the Qwen3.5 GGUF chat template written out; it equals the Jinja template (rendered by
jinja2 with trim_blocks / lstrip_blocks) on: a system turn; earlier thinking dropped; image parts; tool definitions; tool
calls; tool results; no generation prompt.
- System first only (else throws); opts.tools: the system turn starts '# Tools\n\nYou have access to the following
  functions:\n\n<tools>' + one tojson line per tool + '\n</tools>' + the call-format rules, then '\n\n' + the system text.
- The last real user question: the last user turn whose text is not all '<tool_response>…</tool_response>' (none: throws).
  An assistant turn after it keeps '<think>\n' + reasoning + '\n</think>\n\n' before its content; one before it is
  '<|im_start|>assistant\n' + content alone. Reasoning: reasoning_content, else the text before '</think>' (the content is
  then the text after it, leading newlines dropped).
- tool_calls: '\n\n' after non-empty content (none after empty), then per call '<tool_call>\n<function=NAME>\n' +
  per argument '<parameter=K>\n' + value + '\n</parameter>\n' + '</function>\n</tool_call>', calls joined by '\n'; a
  value that is an object or list is tojson (Python json.dumps separators ', ' ': ', non-ASCII kept), anything else str()
  (True / False / None). Arguments given as JSON text are parsed first (as llama.cpp does).
- Tool results: a run of tool messages is one user turn: '<|im_start|>user' + per result '\n<tool_response>\n' + text +
  '\n</tool_response>' + '<|im_end|>\n'.
- opts.thinking: generation prompt ends '<think>\n' (else '<think>\n\n</think>\n\n'); opts.generation false: none.
- Consequence: a reply written after '<think>\n\n</think>\n\n' comes back next turn as '<|im_start|>assistant\n' + reply, so
  the next prompt matches the last one only up to the reply's '<|im_start|>assistant\n'; within a tool-call loop (no new
  user question) it matches through the reply.

## Saved states (QWEN_STATE, QWEN_CPU, QWEN_GPU)
- qwenStateKeeper(state, dev, reset) over the runner's recurrent layers ({ conv, mem } each): saveState(reuse) copies all
  of them into one snapshot (CPU: Float32Arrays; GPU: one COPY buffer, copyBufferToBuffer queued with the runner's work),
  loadState(snap) copies back, freeState / freeStates free GPU snapshots (destroy() frees all). stateBytes: one snapshot
  (35B-A3B: 30 DeltaNet layers x (32 heads x 128 x 128 + conv) x 4 B ≈ 63 MB).
- The attention layers' K/V cache needs no copy: it is kept by position, so after going back to position p every entry
  before p is still right while those after are written again.
- reset() is counted: epoch() changes on every reset, so a prompt cache sees that something else used the runner.

## The prompt cache (PROMPT_CACHE, GENERATE)
- promptCacheFor(runner, { mark, max }): one cache per runner. feed(tokens, keys, input, onProgress) -> the scores after the
  last token, like prefill. keys are compared with the last fed prompt's; the runner restores its latest snapshot at or
  before the first difference (none: reset()), reads from there in chunks, and saves at each mark ('<|im_start|>'), every
  512 tokens and at n - 1 (just before the last token, so a repeat of the same prompt reads one token) the positions that
  (From Lantern 1.24.55 the rule is: one state at the prompt's end, the last '<|im_start|>'; then, newest first, the places where a
  prompt parted from a different conversation; then thinned as here. What follows is the rule as Job 15b built it.)
  promptCachePlan keeps: at most max (at least 2), always the last two; then the one whose removal leaves the smallest
  unsaved stretch goes first. Snapshots dropped are reused for new ones. The shift for written tokens is set at the end.
- Only checkpoints are trusted: generation moves the recurrent state on (and run-ahead may compute past the stop), so the
  cache keeps the prompt's keys only, never the reply's.
- A prompt longer than the context throws "the request (N tokens) exceeds the available context size (M tokens)" (llama-
  server's words, which Lantern's AI_FIT understands).
- generate(opts.cache): the prompt goes through cache.feed; result.reused = tokens not read again. Without a cache it is as
  before. Keys: visionPromptInput gives keys (an image token: image.key + ':' + i), else the token ids.
- Checked: on the CPU a cached turn gives the same tokens and scores bit for bit as a fresh runner; on the GPU the same
  tokens, scores within 1e-5 with float kernels (the last token reads through the one-token kernels, 8-bit when on).

## The chat endpoint (CHAT_SESSION)
- chatComplete(request, hooks) -> an OpenAI chat.completion: request { messages, max_tokens (to the context's end),
  temperature 0.8, top_p 0.95, seed (random), tools, enable_thinking / chat_template_kwargs.enable_thinking (off) };
  hooks { engine, onText, shouldStop, say, imageTokens, onRead }. One call at a time (a queue).
- Images: chatImageKey (text by two 32-bit hashes + length; objects by identity) + reader + detail; read once, kept while
  some message still carries them (CHAT_SESSION.images).
- The runner's cache keeps chatCacheMax(runner) snapshots: 256 MB of them, 2 to 12; on the GPU no more than fit between
  the model (and a kept reader) and sysProbeCeiling, but at least 2.
- chatReply(text, { thinking, tools }): reasoning before '</think>' (all of it when thinking and no '</think>'); with
  tools, '<tool_call><function=…><parameter=…>' blocks become { id, type: 'function', function: { name, arguments (JSON
  text) } }, values typed by the tool's schema (string stays text; else JSON, True / False / None, else text).
- finish_reason: tool_calls | length (max_tokens or context) | stop; stopped: true when shouldStop ended it. usage has
  prompt_tokens_details.cached_tokens; timings uses llama-server's names (cache_n, prompt_n, prompt_ms, predicted_*).

## Lantern (LANTERN_ENGINE)
- lanternEngine(AI, hooks) -> { available (WebGPU), chosen, ready (a chat model loaded), label, canSee (an mmproj loaded),
  ensure, complete(messages, opts), info }, the shape of Lantern's AI_DEVICE engine. complete: temperature 0 and
  max_tokens 512 when missing, thinking off, pictures at LANTERN_IMAGE_TOKENS (1,024) tokens; sets AI.lastUsage
  { completion, prompt, cached }, lastFinish, lastReply; a signal that aborts rejects with an AbortError.
- lanternAttach(id): registers it with window.Lantern.ai when the page has Lantern (Job 15 puts the engine in Lantern).

## Page (UI_CHAT, UI_RUN, UI_VISION, MARKUP, STYLES, MAIN)
- In chat format, Generate is a turn: your message (with the strip's images, which leave the strip) and the streamed reply
  join the conversation in #output (You / Model, thinking in grey); the prompt box empties. New chat (#btnNewChat, shown
  in chat format) starts again; another model starts again. A failed turn is taken back out.
- The stats line: tokens, speed, why it ended, "conversation N tokens: K kept, R read in S s", new images read.
- Plain (not chat format) Generate is as before, without images.

# Job 15b — the prompt cache keeps where prompts part
- feed() also saves at the first difference from the last prompt (when it lies after the state it went back to): the state
  after everything the two prompts share. Lantern's Assist sends one 1,900-token message per question whose first ~1,750
  tokens are the same for every question; the next question goes back to that state and reads only its own ~150 tokens.
- hot: the first differences and the states gone back to, most recent first (only those at or before the current first
  difference). promptCachePlan(list, max, hot) keeps the last two positions, then the hot ones while there is room, then
  thins the rest as before (smallest unsaved stretch first). Without hot positions it keeps what it kept before.
- Checked (CPU exact, GPU same tokens): four prompts sharing a 719-token head read 747, 235 (from 512), 28, 28 tokens.
# Job 16 — faster prompt reading

Prompts are read in batches of 16 tokens (QWEN_GPU_BATCH). On the user's RTX A5000 laptop a 3,300-token prompt was read at
about 196 tokens/s (35B-A3B) and 120-150 tokens/s (9B), against ~45-53 written. Three parts held batches back: DeltaNet's
memory went through GPU memory twice per token, one token after another; the batch's matrices used float x while the
one-token 8-bit kernels were 2-20x faster per weight on that GPU; and a MoE batch read each chosen expert once per token
that chose it. Each new path is an option (configure) and tuning keeps whichever is faster on the GPU at hand.

## DeltaNet in registers (QWEN_GPU_DELTA, QWEN_GPU_PLAN)
- wgslDeltaRegs(ds): deltagn's job, bindings, uniform and dispatch (one workgroup per value head) with 2*ds threads: thread
  li owns value column li / 2 and key rows (li % 2) * ds/2 .. + ds/2 of the head's ds x ds memory, loads them once per
  batch, runs the batch's tokens (q and k of each token in workgroup memory; the two halves summed through workgroup
  memory; the gated rms norm over the head as before) and stores them once. ds even, <= 128 (else deltagn).
- wgslConvRegs(ds, k): convnorm's job with each channel's last k-1 inputs and its k weights in registers for the batch.
- opt.deltaRegs (on): the plan's DeltaNet steps use them, for one token and for batches.
- Checked: against deltagn / convnorm on random input at ds 32 and 128, 16 / 5 / 1 tokens (memory and output within
  1e-5; conv identical); whole tiny models within 1e-5 of the old kernels.

## The 8-bit prompt kernel (QWEN_GPU_INT_GROUPS, QWEN_GPU_INT_MM, QWEN_GPU_SIZE, QWEN_GPU_PLAN)
- wgslIntGroupFn(type, w, s) -> fn ig<s>(base, g) -> IG { qa, qb, s, m }: group g (32 weights) of a padded block as 8 words
  of packed 8-bit weights with the two halves' scales s and min terms m, so that group . x = xd.x * (s.x*A0 + s.y*A1 -
  m.x*xd.y - m.y*xd.z) for an 8-bit x block (A0, A1: the halves' integer dot products). Q8_0, Q4_K, Q6_K, IQ3_S, IQ2_S.
- wgslIntMatmulGroup(types): wgslMatmulGroup's 16-token job (same uniform and dispatch, 64 rows per workgroup, 4 threads
  per row) reading the batch's 8-bit x (xq / xd; token t's block b at t * cols / 32 + b): each 256-column slice of the 16
  tokens' x goes to workgroup memory once; each group a thread unpacks is multiplied by all 16 tokens with dot4I8Packed.
- opt.intMatmul (on; needs intDot): a batch's matrices of those types with cols % 256 == 0 use it, after one 'x to 8 bits'
  step for the whole batch's x; b.xq / b.xd hold a batch of the largest input (QWEN_GPU_SIZE).
- Checked: against the float prompt kernel per format, 16 and 13 tokens: x exact in 8 bits within 1e-4, random x within
  2e-2, rows of tokens past nt untouched; whole tiny models read as a prompt close to the CPU with 8-bit x.

## Experts read once per batch (QWEN_GPU_EXPERTS, QWEN_GPU_MOE, QWEN_GPU_PLAN)
- qwenGpuMoe(x, l, o): layer l's MoE feed-forward, moved out of qwenGpuPlan unchanged except for grouping.
- wgslExpertGroups(k, nE, tb): one workgroup lists the batch's distinct experts in b.grp: [count, then per entry: expert,
  token mask, the choice j of each token in the mask]. Order of entries is free.
- wgslIntExpertsGrouped(type, cg, tb): one workgroup per (64 rows, entry): the entry's tokens' 8-bit x (t * xT + j * xJ)
  in workgroup memory cg groups at a time (qwenGpuChunkGroups(cols): 8, 4, 2 or 1), each group unpacked once and
  multiplied by all of them; results where the one-token experts kernels put them. Dispatch (ceil(rows/64), min(nE, tb*k)).
- opt.groupExperts (on; needs intDot, batches only): the grouping step after the router, then the grouped kernel.
- Checked: the lists against the router's choices (16 and 5 tokens); the kernel against wgslIntExperts within 1e-5 for
  every 8-bit format and the gate, down and a 64-column shape; whole tiny MoE models close to the CPU with 8-bit x.

## Timing and tuning (QWEN_GPU_TIME, QWEN_GPU, QWEN_GPU_TUNE)
- qwenGpuTime(h, reps, keepOp, tb): GPU time of one token's steps (tb 1, with the head) or a prompt batch (just after the
  last position, no head). runner.timeGpu(reps, keepOp, tb), parts(tb), steps(tb), dispatches(tb), options().
- qwenGpuTune: with the 8-bit kernels on, one prompt batch is timed with intMatmul on and off (triedB), then for MoE
  with groupExperts on and off (triedG); the faster setting stays. runner.tuned gains intMatmul, triedB, groupExperts, triedG.

## The prompt cache keeps where prompts part (PROMPT_CACHE: Job 15b in Lantern, now here)
- feed saves a state at the first difference itself (where the new prompt stops matching the last), and keeps first the
  hot positions: that one and the state it went back to. promptCachePlan(list, max, hot) holds the last two, then the hot
  ones while there is room.
- Checked: four prompts sharing a 719-token head (747 tokens) reuse 0, 512, 719, 719 tokens, same tokens as fresh runners.
