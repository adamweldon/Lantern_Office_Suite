(function(){
 const p=window.Lantern.aiPlan,out={checks:0,fail:[]};
 const test=(message,got,expected)=>{out.checks++;if(got!==expected)out.fail.push({message,got,expected});};
 const check=(word,base,expected)=>test(word+' from '+base,p.when(word,base),expected);
 check('February 29','2027-12-18','2028-02-29');check('Feb 29','2028-02-29','2028-02-29');check('29 Feb.','2028-03-01','2032-02-29');
 check('February 29','2096-03-01','2104-02-29');check('29 Feb 2100','2096-03-01',null);check('2100-02-29','2099-05-01',null);
 check('29 February 2000','1999-12-01','2000-02-29');check('February 29, 2400','2399-12-31','2400-02-29');
 check('in one year','2024-02-29','2025-02-28');check('in 12 months','2024-02-29','2025-02-28');
 check('in 4 years','2096-02-29','2100-02-28');check('in 4 years','2024-02-29','2028-02-29');
 check('in one month','2100-01-31','2100-02-28');check('in one month','2024-01-31','2024-02-29');
 check('tomorrow','2100-02-28','2100-03-01');check('tomorrow','2400-02-28','2400-02-29');check('in seven days','2024-02-24','2024-03-02');
 check('Sept. 3','2026-12-01','2027-09-03');check('on 3 September','2026-12-01','2027-09-03');
 for(const s of ['April 31','Marbles 1','Februaty 4','Juniper 7','January 0','2026-00-12','2027-01-00','2100-04-31','0000-01-02','in 999999999999999999999 days','in 10000 years'])check(s,'2026-01-01',null);
 check('tomorrow','9999-12-31',null);check('February 29','9999-12-31',null);
 const plan=p.plan({lines:['29 Feb | Write summary | yearly','April 31 | Invalid','2027-12-18 | Test'],closed:true},'2027-12-18');
 test('dated plan invalid counts',plan.problems.length,1);test('plan chronological events',plan.events.map(e=>e.date).join(','),'2027-12-18,2028-02-29');
 test('said date',p.said('seven days from today','2024-02-24')[0].date,'2024-03-02');
 return out;
})()
