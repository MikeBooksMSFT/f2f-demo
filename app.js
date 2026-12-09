const $ = selector => document.querySelector(selector);
const STORAGE = 'f2f-demo-v2';
const money = amount => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const purposes = {
  work: { label: 'Work & transport', title: 'A little help getting to work.', story: 'An interest-free request for transport or work essentials.' },
  learning: { label: 'Learning & growing', title: 'Tools for the next chapter.', story: 'Learning tools and a little support for a new beginning.' },
  essentials: { label: 'Everyday essentials', title: 'A little breathing room.', story: 'A little breathing room for everyday essentials.' },
  fresh: { label: 'A fresh start', title: 'A boost for what comes next.', story: 'Practical support for a fresh start, with a plan to repay.' },
  teachers: { label: 'Teachers & classrooms', title: 'A little support for the classroom.', story: 'Classroom supplies and teaching essentials for the next school term.' },
  college: { label: 'College expenses', title: 'Keep the next chapter on track.', story: 'Books, supplies, and the practical costs of keeping college on track.' },
  medical: { label: 'Medical expenses', title: 'Some breathing room for a medical expense.', story: 'A little support with an unexpected medical expense.' },
  emergency: { label: 'Emergencies', title: 'A hand when the unexpected happens.', story: 'A hand with an unexpected expense when plans change.' },
  housing: { label: 'Housing & bills', title: 'Help keep the essentials covered.', story: 'Help keeping housing and household bills covered.' }
};
const supportGroups = { everyone: 'Everyone', military: 'Military community', responders: 'First responders', teachers: 'Teachers' };
const serviceGroups = ['military', 'responders'];
const paymentMethods = ['Zelle', 'PayPal', 'Venmo', 'Cash App'];
const loanContributors = [{ label: 'Contributor #041', weight: 50 }, { label: 'Contributor #095', weight: 30 }, { label: 'Contributor #128', weight: 20 }];
const currencyWithCents = cents => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(cents / 100);
function allocateRepayment(amount) {
  if (!Number.isInteger(amount) || amount < 1 || amount > 5000) return null;
  const cents = amount * 100;
  const allocations = loanContributors.map(person => ({ ...person, cents: Math.floor(cents * person.weight / 100) }));
  let remainder = cents - allocations.reduce((sum, item) => sum + item.cents, 0);
  for (const item of allocations) { if (remainder-- > 0) item.cents += 1; }
  return allocations;
}
const loans = [
  { id: 'F2F-1042', name: 'Anonymous member #022', title: 'Work commute loan', principal: 1200, balance: 750, due: 150, paid: 50, installment: 'Installment 4 of 8' },
  { id: 'F2F-1051', name: 'Anonymous member #075', title: 'Everyday essentials loan', principal: 600, balance: 425, due: 100, paid: 25, installment: 'Installment 3 of 6' },
  { id: 'F2F-1080', name: 'Your profile', title: 'Learning tools loan', principal: 600, balance: 400, due: 100, paid: 20, installment: 'Installment 3 of 6' }
];
const narratives = {
  morgan: { title: 'The car has other plans. I still have a shift.', story: 'The repair estimate arrived before payday. I can cover part of it; an interest-free loan would close the gap and keep my workdays on track.', fullStory: ['My car has developed a dramatic new sound. The mechanic calls it a repair; I call it extremely inconvenient timing. I have put money aside, but not enough to cover the whole bill before my next shift.', 'I am asking for help with the repair, not a replacement car. Eight monthly repayments would let me spread the remaining cost. Whether someone in my own circle or a neighbor here can help, I want the amount and the plan to be clear from the start.'] },
  jules: { title: 'One less payment to carry this month.', story: 'An unexpected week away from work has made a familiar payment feel heavy. A gift toward F2F-1042 would help without creating another debt.', fullStory: ['Most months, the plan works. This month brought fewer paid hours and the same familiar bills. The original work-commute loan is still useful; the next installment is simply harder to fit around everything else.', 'I am asking for help with that existing payment, not a second loan. Even part of the installment would make room in the budget. Any contribution goes toward F2F-1042 and does not have to be repaid to the helper.'] },
  'open-offer': { title: 'Someone once gave me a little runway.', story: 'A practical loan helped me find my feet during a transition. I would like to offer the same kind of breathing room, without charging interest.', fullStory: ['When I was starting over, the most useful help was not a big speech. It was someone sitting at the kitchen table and asking what would actually make the next month easier.', 'I would like to offer that kind of practical support to someone in the military community. This is a loan, not a gift: up to $1,000, repaid over ten months. Let us talk through the purpose and the schedule before either side decides anything.'] },
  sam: { title: 'Books for the next chapter.', story: 'I found used copies, borrowed what I could, and still have a textbook-shaped gap. Six repayments would keep the semester budget manageable.', fullStory: ['My course list is exciting. The book list is considerably less charming. I have compared used editions and checked the library, but several required materials still need to be bought.', 'The request is for books and course supplies, not a whole semester of tuition. I would repay the principal over six months. I want to spend more time learning the material than worrying about how to get it.'] },
  alex: { title: 'The appointment was planned. The extra bill was not.', story: 'An unexpected medical cost squeezed the monthly budget. Help with the next F2F-1051 installment would mean one less thing to juggle.', fullStory: ['I had a plan for the month, right down to groceries. An extra medical expense rearranged it. I would rather keep the details private and be very clear about the help I am asking for.', 'This request is only for a contribution toward the next installment on F2F-1051. It is not a new medical loan and would not create another repayment obligation. A little room around one bill can matter more than it looks on paper.'] },
  'payment-offer': { title: 'I cannot fix a hard week. I can cover a little of it.', story: 'I have set aside $100 to help with an existing F2F payment, with a focus on first responders. No new debt, and no big explanation required.', fullStory: ['Some weeks ask a lot of a person. I cannot take over a shift or change what happened, but I can make a small practical offer.', 'I would like to put up to $100 toward an existing F2F installment for someone in the first-responder community. This is payment help, not a loan to the borrower. Choose a specific installment so the amount and its purpose stay clear.'] },
  classroom: { title: 'Big classroom ideas. Very small supply cupboard.', story: 'The lesson plans are ready. The shared scissors, not so much. A small interest-free loan would cover reusable classroom supplies.', fullStory: ['There are excellent ideas on my lesson plan and exactly one pair of scissors everyone agrees still works. I have gathered hand-me-downs, but a few dependable supplies would make a real difference to the day.', 'I am asking for a modest set of reusable classroom materials and will repay the principal over six months. The goal is less improvising around missing basics and more time getting on with the lesson.'] },
  'teacher-offer': { title: 'For the teacher who makes a little go a long way.', story: 'I remember the teachers who made things work with almost nothing. I can offer an interest-free loan for a practical classroom need.', fullStory: ['A good classroom idea should not always depend on someone quietly paying for everything themselves. I would like to help a teacher spread a manageable expense rather than add interest to it.', 'My offer is up to $750 over six months. Tell me what you need, what it would change, and whether the repayment schedule fits. This is a conversation about a repayable loan, not an expectation that anyone has to take it.'] },
  'storm-help': { title: 'The rain found the one weak spot.', story: 'A storm turned a small repair into an urgent one. I have covered the first part; a six-month loan would help finish the job.', fullStory: ['The weather forecast said rain. It did not mention the bucket I would need in the hallway. I have already arranged the first part of the repair, but the remaining cost arrived all at once.', 'I am asking for help finishing an essential repair before another storm makes it worse. Six monthly repayments would be more manageable than one urgent bill. I can explain the scope without turning a difficult week into a public spectacle.'] },
  'bicycle-repair': { title: 'My bike is committed to becoming a stationary bike.', story: 'A worn drivetrain has interrupted my work commute. A repair and safety kit would get these two wheels back to being transport.', fullStory: ['My bicycle has apparently decided it would prefer an indoor career. Unfortunately, my job is still several miles away. Repairing the drivetrain costs less than replacing the bike, and I have found a practical quote.', 'The request covers the repair and a basic safety kit. Four monthly repayments would keep it manageable. It is a small thing in the grand scheme of things, but a dependable way to get to work changes the whole week.'] },
  'trade-tools': { title: 'A new trade needs more than borrowed tools.', story: 'I have a chance to build a new skill into steady work. A starter toolkit would mean fewer borrowed tools and a clearer next step.', fullStory: ['I have been learning with a borrowed toolkit and a very patient friend. Now I need a few reliable basics of my own to keep moving into the work.', 'This is a request for a starter kit, not a workshop full of equipment. I would repay the principal across twelve months. I want to build something steady, one useful tool and one clear commitment at a time.'] },
  'teacher-laptop': { title: 'The laptop fan is teaching its own music lesson.', story: 'My lesson-planning laptop sounds ready for takeoff. A dependable replacement would keep the planning moving; ten repayments would spread the cost.', fullStory: ['The laptop still turns on, which feels optimistic until the fan joins the lesson. It has reached the point where planning around its next freeze takes almost as long as planning the class.', 'I have chosen a basic replacement, not a top-of-the-range machine. An interest-free loan over ten months would spread the cost. The hope is simple: open the lesson plan and actually get to the lesson plan.'] },
  'classroom-storage': { title: 'Less time finding the supplies. More time using them.', story: 'Reusable storage and a few missing basics would make the classroom easier to share. A five-month plan keeps the request small and specific.', fullStory: ['At the moment, finding the right supplies involves several boxes and more optimism than I would recommend. A little storage would make the materials we already have much easier to use.', 'The request covers reusable organizers and a short list of classroom basics. Five repayments would keep the cost manageable. It is not glamorous, but an easier start to the day is worth a lot.'] },
  'campus-laptop': { title: 'A laptop that stays awake through the lecture.', story: 'I have saved toward a basic replacement. Help closing the gap would mean fewer borrowed computers and a steadier college routine.', fullStory: ['I am working around a laptop that switches itself off at the most interesting point in an assignment. The campus computers help, but their hours and mine do not always line up.', 'I have saved part of the cost of a practical replacement. An interest-free loan over twelve months would close the gap. This is about having a dependable tool for college, not the newest thing on the shelf.'] },
  'tuition-gap': { title: 'So close to the next semester. One gap left.', story: 'The college budget is nearly in place. A longer, interest-free repayment plan would help bridge the remaining cost without giving up the semester.', fullStory: ['I have put the numbers together more than once. Most of the next semester is accounted for, but there is still a gap between the plan and the deadline.', 'I am asking for a defined amount toward college expenses, with repayments over twenty months. I would like to talk through the plan carefully. The goal is to keep studying without pretending a loan is anything other than a responsibility to repay.'] },
  'medical-travel': { title: 'Getting there is part of getting through it.', story: 'Travel around medical appointments has added up. A seven-month loan would spread those practical costs while keeping the personal details private.', fullStory: ['An appointment has a time on the calendar. Getting there has a cost that is less obvious until you add the journeys together. That is the part I am asking for help with.', 'The request is for transport and practical travel expenses, not a public account of my health. Seven monthly repayments would make the extra cost easier to manage. I would appreciate a clear conversation and a little privacy.'] },
  'clinic-bridge': { title: 'A hard month does not need another interest charge.', story: 'An unexpected bill has made this month tight. A short interest-free bridge would give me a defined amount to repay over four months.', fullStory: ['A bill arrived that I had not left enough room for. There is no dramatic ending to the story; just a budget that needs a little space while I catch up.', 'I am exploring a small interest-free loan and a four-month plan. I would prefer to keep the medical details private and focus on the amount, the purpose, and whether the schedule is realistic.'] },
  'urgent-appliance': { title: 'The fridge picked a very expensive day to retire.', story: 'The fridge stopped being cold just as the groceries arrived. A repair would cost less than replacing it, but more than this month has spare.', fullStory: ['The fridge and I have had a good run. Its timing, however, could use some work. A repair is possible, and I would much rather fix it than replace it.', 'I am asking for help covering the repair over five monthly repayments. It is the kind of everyday emergency that is easy to understand and awkward to fund all at once.'] },
  'home-repair': { title: 'A safe repair, before the small problem gets bigger.', story: 'A necessary home repair is beyond the usual monthly buffer. An eighteen-month plan would spread the cost without adding interest.', fullStory: ['I have been managing around a small problem at home, but it has reached the point where waiting is not the practical choice. The work is essential rather than cosmetic.', 'I have a clear scope for the repair and have put part of the cost aside. Repaying the rest over eighteen months would leave room for the ordinary bills. I am asking for a sensible plan, not a perfect house.'] },
  'utility-bridge': { title: 'A short bridge for a very ordinary bill.', story: 'An uneven month has left a utility bill ahead of the budget. Three repayments would help keep the essentials covered.', fullStory: ['This is not a whole new chapter. It is one ordinary bill arriving during an uneven month, when the usual buffer has already gone somewhere else.', 'A short, interest-free loan over three months would cover the gap. I would like to keep the amount small and the plan plain, whether the help comes from my own circle or someone in the community.'] },
  'grocery-bridge': { title: 'The shopping list got longer than the budget.', story: 'A small loan would make room for groceries and household basics between bills. Nothing fancy: a little breathing room and three repayments.', fullStory: ['I have become very good at doing the shopping-list arithmetic in my head. This month the numbers still refuse to be helpful. A few household costs arrived together, and the basics need a little room.', 'I am asking for a small amount for groceries and essentials, repaid over three months. There is no grand promise here, just a practical next step and a plan to return the principal.'] },
  'new-role': { title: 'A fresh start comes with a lot of cardboard boxes.', story: 'A move has brought a new beginning and several up-front costs. Fifteen repayments would make the practical side of starting over less steep.', fullStory: ['There are good things about a fresh start. Buying the same household basics again is not my favorite one. I am making a transition and have covered much of the move already.', 'This request is for the remaining essentials, not a whole new lifestyle. A fifteen-month repayment plan would spread the up-front cost. I would welcome a thoughtful conversation with someone who understands transitions.'] },
  certification: { title: 'One exam between practice and the next step.', story: 'I have done the studying. The course and exam costs are the next hurdle. Nine interest-free repayments would help turn preparation into progress.', fullStory: ['The revision notes are everywhere, including one on the kettle. I have put the time into learning; now I need to cover the final course materials and exam costs.', 'I am asking for a loan with nine monthly repayments. The qualification is a next step, not a guaranteed job or income promise. I want to give the work I have already done a fair chance to count.'] },
  'training-kit': { title: 'Ready to learn. Missing a few practical pieces.', story: 'The next stage of training needs a basic kit. Five repayments would help me buy only what I need and keep practicing.', fullStory: ['I have been learning a new skill with a mixture of borrowed equipment and workarounds. The next stage needs a small, specific kit of my own.', 'I have kept the list to practical essentials. A five-month loan would spread the cost and let me keep practicing. Progress does not always look dramatic; sometimes it looks like finally having the right materials on the table.'] },
  'work-tools-offer': { title: 'I would rather back a practical next step.', story: 'Tools, transport, or the thing that makes a workday possible: I can offer an interest-free loan and take time to understand the plan.', fullStory: ['I like the kind of help that has a clear job to do. A repaired vehicle, a starter toolkit, or a practical work expense can make a next step possible.', 'I can offer up to $1,500 over twelve months. I am not looking for an inspiring pitch. Tell me what you need and whether the repayment schedule would be manageable. Clear expectations matter on both sides.'] },
  'commute-offer': { title: 'For a commute that needs a little backup.', story: 'I have room to lend toward a practical transport need in the military community. Five repayments, no interest, and a conversation first.', fullStory: ['Transitions can leave a surprising number of practical loose ends. A reliable way to get to work should not be the thing that holds everything else up.', 'I would like to offer up to $500 toward transport for someone in the military community. It is a repayable loan over five months. Before anything else, let us see whether the amount and timing actually fit.'] },
  'college-offer': { title: 'More attention on the semester. Less on the interest.', story: 'I can offer a college-expense loan with a longer repayment schedule. Books, supplies, or a defined gap: let us start with what is needed.', fullStory: ['I remember how many small costs sat around the headline price of a college semester. I would like to help someone put a clear plan around one of those gaps.', 'My offer is up to $2,000, repaid over twenty months without interest. It is not a scholarship or a promise of an outcome. It is a practical loan we can discuss carefully before deciding.'] },
  'books-offer': { title: 'I still remember that textbook receipt.', story: 'Some receipts stay with you. I can offer a smaller interest-free loan for college books and supplies, with five monthly repayments.', fullStory: ['I once stared at a textbook receipt as if the numbers might rearrange themselves. They did not. Someone helped me make a manageable plan, and I have not forgotten it.', 'I can offer up to $350 for college books or required supplies, repaid over five months. A smaller request deserves the same care and clear terms as a larger one.'] },
  'classroom-offer': { title: 'For classroom ideas that deserve better than “maybe”.', story: 'I have set aside an interest-free loan offer for teachers. A specific idea, a practical budget, and room to talk through the repayment plan.', fullStory: ['The classroom projects I remember most were not always the expensive ones. They were the ones someone cared enough to make possible.', 'I can offer up to $1,200 over twelve months for a teacher or classroom need. Let us talk about what the amount would cover. This is repayable principal, not a grant, and it should only make sense if the schedule works.'] },
  'medical-offer': { title: 'A little room around an unexpected expense.', story: 'I can help spread a medical expense without adding interest. You do not need to tell a public story about your health to explain the practical need.', fullStory: ['An unexpected expense can be stressful enough without feeling you have to explain every personal detail to strangers. I would like the conversation to stay respectful and practical.', 'I can offer up to $1,000 over ten months. We can focus on the amount and the repayment plan rather than private health information. No loan is right simply because it is interest-free; the schedule should still be manageable.'] },
  'emergency-offer': { title: 'For the person who usually answers the call.', story: 'I can offer a small emergency-expense loan focused on first responders. Sometimes the person helping everyone else needs a practical hand too.', fullStory: ['Being the person people call does not stop the fridge breaking or the car needing a repair. Ordinary emergencies still happen after a long shift.', 'I would like to offer up to $500 over five months, with a focus on the first-responder community. There is no expectation to share a dramatic story. A clear purpose and a realistic repayment conversation are enough to begin.'] },
  'housing-offer': { title: 'For the place where the rest of life happens.', story: 'An essential housing cost can need more time than a single month allows. I can offer a longer interest-free plan, with clear limits.', fullStory: ['Home is where so much of life has to fit. An essential repair or housing cost can be hard to absorb without disturbing everything else.', 'I can offer up to $3,000 over twenty-four months. That is a larger commitment, so I would rather take time to talk through the purpose and the full repayment schedule than hurry anyone into a decision.'] },
  'essentials-offer': { title: 'It does not have to be a big amount to matter.', story: 'I have $250 available for a small, practical loan. Groceries or household essentials can be enough of a reason to ask.', fullStory: ['Not every request needs a big turning point. Sometimes a modest amount makes the week less tight and leaves a little room to think.', 'I can offer up to $250 for everyday essentials, repaid across five months without interest. I would like to help with a clear, manageable amount rather than a bigger loan than someone actually needs.'] },
  'restart-offer': { title: 'A longer runway for a careful fresh start.', story: 'I can offer a larger interest-free loan focused on military-community transitions. There is time to ask questions before making a plan.', fullStory: ['A fresh start can be hopeful and expensive at the same time. I have room to offer a larger loan, but I do not want anyone to confuse a generous amount with an easy obligation.', 'The offer is up to $5,000 over twenty-four months, focused on the military community. Let us start with the actual need, the smaller alternatives, and what a realistic repayment schedule would look like.'] },
  'learning-offer': { title: 'For the skill you keep meaning to make time for.', story: 'A course, some materials, or the right tool can be a useful beginning. I can offer an interest-free loan for a practical learning goal.', fullStory: ['I like seeing someone make space to learn, whether that means a course or finally getting the materials to practice at home. The next step does not have to be impressive to anyone else.', 'I can offer up to $800 over eight months. Tell me what it would cover and whether the schedule leaves room for the rest of your life. A skill is an opportunity, not a guaranteed financial return.'] },
  'installment-circle': { title: 'A little gift toward a payment already in progress.', story: 'I have set aside $200 for existing F2F installments. This is a way to lighten a payment without asking someone to take on a second loan.', fullStory: ['Sometimes the most useful help is not starting something new. It is making a commitment already in progress a little easier to carry.', 'I can contribute toward an existing F2F installment, up to $200 in total. This is non-repayable payment help, not a loan to the person receiving it. Pick the specific payment so we both know exactly what the contribution is for.'] }
};
const seed = [
  { id: 'morgan', shareCode: 'seed-014', purpose: 'work', title: 'A reliable ride. A fresh start.', story: 'A car repair would make the commute dependable again. An interest-free loan, with a clear plan to repay over eight months.', amount: 800, funded: 550, months: 8, type: 'loan', color: 'sky', claim: 'military', identityStatus: 'simulated' },
  { id: 'jules', shareCode: 'seed-022', purpose: 'emergency', title: 'Take a payment off their plate.', story: 'Help lighten the next payment on an existing F2F loan. This is a gift toward the installment, not another loan.', amount: 150, months: 0, type: 'payment', loanId: 'F2F-1042', color: 'mint', claim: 'responders', identityStatus: 'simulated' },
  { id: 'open-offer', purpose: 'fresh', title: 'A small boost, without the interest.', story: 'An interest-free loan offer focused on the military community. A small boost now, with principal repaid over ten months.', amount: 1000, months: 10, type: 'offer', color: 'sky', targetGroup: 'military' },
  { id: 'sam', shareCode: 'seed-063', purpose: 'college', title: 'Books for the next chapter.', story: 'Textbooks and supplies for the next college semester. A clear six-month repayment plan, with no interest.', amount: 600, funded: 200, months: 6, type: 'loan', color: 'mint' },
  { id: 'alex', shareCode: 'seed-075', purpose: 'medical', title: 'A little room for an unexpected expense.', story: 'An unexpected medical expense has squeezed the monthly budget. Help with an existing F2F installment would create a little room.', amount: 100, months: 0, type: 'payment', loanId: 'F2F-1051', color: 'ice' },
  { id: 'payment-offer', purpose: 'emergency', title: 'I can help with an F2F payment.', story: 'Up to $100 toward an existing F2F installment, with a focus on first responders. Payment help is a gift, not a new debt.', amount: 100, months: 0, type: 'payment-offer', color: 'mint', targetGroup: 'responders' },
  { id: 'classroom', shareCode: 'seed-091', purpose: 'teachers', title: 'A little more for the classroom.', story: 'A few classroom supplies would go a long way. An interest-free loan keeps the ask manageable and the repayment plan clear.', amount: 450, funded: 180, months: 6, type: 'loan', color: 'ice' },
  { id: 'teacher-offer', purpose: 'teachers', title: 'A boost for the people who teach.', story: 'An interest-free loan offer for teachers and classroom needs. Principal repaid over six months, without interest.', amount: 750, months: 6, type: 'offer', color: 'sky', targetGroup: 'teachers' },
  { id: 'storm-help', shareCode: 'seed-097', purpose: 'emergency', title: 'When an unexpected repair can’t wait.', story: 'An emergency repair cannot wait until next month. A clear six-month plan would spread the cost without adding interest.', amount: 650, funded: 200, months: 6, type: 'loan', color: 'mint' },
  { id: 'bicycle-repair', memberNumber: '101', shareCode: 'seed-101', purpose: 'work', title: 'Two wheels. One dependable commute.', story: 'A bicycle repair and safety kit would make the work commute reliable again. A small loan with a four-month plan.', amount: 275, funded: 100, months: 4, type: 'loan', color: 'mint' },
  { id: 'trade-tools', memberNumber: '102', shareCode: 'seed-102', purpose: 'work', title: 'The right tools for a new trade.', story: 'A starter toolkit for a new trade. The right equipment now, with repayments spread across the year.', amount: 1200, funded: 450, months: 12, type: 'loan', color: 'ice' },
  { id: 'teacher-laptop', memberNumber: '103', shareCode: 'seed-103', purpose: 'teachers', title: 'A laptop that can keep up with lesson plans.', story: 'An unreliable laptop is slowing down lesson planning. An interest-free loan could make room for a dependable replacement.', amount: 950, funded: 400, months: 10, type: 'loan', color: 'sky' },
  { id: 'classroom-storage', memberNumber: '104', shareCode: 'seed-104', purpose: 'teachers', title: 'A more organized start to the school day.', story: 'Classroom storage and reusable supplies for a more organized school day. A modest amount, spread over five repayments.', amount: 325, funded: 100, months: 5, type: 'loan', color: 'mint' },
  { id: 'campus-laptop', memberNumber: '105', shareCode: 'seed-105', purpose: 'college', title: 'A dependable laptop for the semester.', story: 'A dependable laptop for the semester. Help close the remaining gap with a clear twelve-month repayment plan.', amount: 1100, funded: 625, months: 12, type: 'loan', color: 'ice' },
  { id: 'tuition-gap', memberNumber: '106', shareCode: 'seed-106', purpose: 'college', title: 'Close a gap. Keep a semester on track.', story: 'A gap in college expenses is putting the semester under pressure. A longer repayment plan could keep the next chapter on track.', amount: 2500, funded: 1300, months: 20, type: 'loan', color: 'sky' },
  { id: 'medical-travel', memberNumber: '109', shareCode: 'seed-109', purpose: 'medical', title: 'Room in the budget for an extra journey.', story: 'Travel around a medical expense has added an unexpected cost. A seven-month plan would make it easier to manage.', amount: 700, funded: 225, months: 7, type: 'loan', color: 'mint' },
  { id: 'clinic-bridge', memberNumber: '110', shareCode: 'seed-110', purpose: 'medical', title: 'A little breathing room for an unexpected bill.', story: 'A short-term bridge around an unexpected bill, with a focus on the first-responder community. Four repayments, no interest.', amount: 400, funded: 150, months: 4, type: 'loan', color: 'ice', claim: 'responders', identityStatus: 'simulated' },
  { id: 'urgent-appliance', memberNumber: '111', shareCode: 'seed-111', purpose: 'emergency', title: 'An everyday essential stopped working.', story: 'An essential appliance needs an urgent repair. Five monthly repayments would spread the cost without adding interest.', amount: 575, funded: 300, months: 5, type: 'loan', color: 'sky' },
  { id: 'home-repair', memberNumber: '112', shareCode: 'seed-112', purpose: 'housing', title: 'A small repair before it becomes a bigger one.', story: 'An essential home repair is easier to handle before it grows. An eighteen-month plan keeps the monthly amount manageable.', amount: 1800, funded: 700, months: 18, type: 'loan', color: 'mint' },
  { id: 'utility-bridge', memberNumber: '113', shareCode: 'seed-113', purpose: 'housing', title: 'Keep the household essentials covered.', story: 'A short bridge for a utility bill. Three repayments, clear principal, and no interest or fees.', amount: 300, funded: 75, months: 3, type: 'loan', color: 'ice' },
  { id: 'grocery-bridge', memberNumber: '114', shareCode: 'seed-114', purpose: 'essentials', title: 'A little space between everyday bills.', story: 'Groceries and household essentials between bills. A smaller community loan with three repayments.', amount: 225, funded: 100, months: 3, type: 'loan', color: 'sky' },
  { id: 'new-role', memberNumber: '115', shareCode: 'seed-115', purpose: 'fresh', title: 'A fresh start with a practical plan.', story: 'Moving essentials for a fresh chapter, with a focus on the military community. A practical plan to repay over fifteen months.', amount: 1500, funded: 500, months: 15, type: 'loan', color: 'mint', claim: 'military', identityStatus: 'simulated' },
  { id: 'certification', memberNumber: '116', shareCode: 'seed-116', purpose: 'learning', title: 'One certification closer to the next chapter.', story: 'A course and exam materials for the next professional milestone. Nine monthly repayments, at zero interest.', amount: 900, funded: 350, months: 9, type: 'loan', color: 'ice' },
  { id: 'training-kit', memberNumber: '117', shareCode: 'seed-117', purpose: 'learning', title: 'Practical supplies for a new skill.', story: 'Practical supplies for learning a new skill. A training kit today, with principal repaid over five months.', amount: 375, funded: 125, months: 5, type: 'loan', color: 'sky' },
  { id: 'work-tools-offer', memberNumber: '118', purpose: 'work', title: 'Ready to help someone get to work.', story: 'An interest-free loan offer for work tools or transport. A practical boost, with repayments spread over twelve months.', amount: 1500, months: 12, type: 'offer', color: 'mint' },
  { id: 'commute-offer', memberNumber: '119', purpose: 'work', title: 'A steadier commute for someone who served.', story: 'An interest-free loan offer focused on military-community transport needs. Five monthly repayments.', amount: 500, months: 5, type: 'offer', color: 'ice', targetGroup: 'military' },
  { id: 'college-offer', memberNumber: '120', purpose: 'college', title: 'Invest in a semester, not an interest rate.', story: 'An interest-free college-expense loan, with principal repaid over twenty months. More room to focus on the semester.', amount: 2000, months: 20, type: 'offer', color: 'sky' },
  { id: 'books-offer', memberNumber: '121', purpose: 'college', title: 'A smaller boost for books and supplies.', story: 'A smaller interest-free loan for college books and supplies. A five-month repayment plan keeps the terms simple.', amount: 350, months: 5, type: 'offer', color: 'mint' },
  { id: 'classroom-offer', memberNumber: '122', purpose: 'teachers', title: 'Let good classroom ideas take shape.', story: 'An interest-free loan offer focused on teachers and classroom resources. Repayable principal, with no interest.', amount: 1200, months: 12, type: 'offer', color: 'ice', targetGroup: 'teachers' },
  { id: 'medical-offer', memberNumber: '123', purpose: 'medical', title: 'Some breathing room when plans change.', story: 'An interest-free loan offer to help spread an unexpected medical expense across ten repayments.', amount: 1000, months: 10, type: 'offer', color: 'sky' },
  { id: 'emergency-offer', memberNumber: '124', purpose: 'emergency', title: 'A practical hand for a first responder.', story: 'A practical loan offer for emergency expenses, with a focus on first responders. Five monthly repayments.', amount: 500, months: 5, type: 'offer', color: 'mint', targetGroup: 'responders' },
  { id: 'housing-offer', memberNumber: '125', purpose: 'housing', title: 'A bigger plan for the place called home.', story: 'A larger interest-free loan for essential housing costs. Twenty-four repayments provide a longer runway.', amount: 3000, months: 24, type: 'offer', color: 'ice' },
  { id: 'essentials-offer', memberNumber: '126', purpose: 'essentials', title: 'Small amounts can make room to breathe.', story: 'A $250 loan offer for everyday essentials. A simple five-month repayment plan and zero interest.', amount: 250, months: 5, type: 'offer', color: 'sky' },
  { id: 'restart-offer', memberNumber: '127', purpose: 'fresh', title: 'Back a fresh start with a longer runway.', story: 'A larger loan offer focused on military-community fresh starts. Principal repaid over twenty-four months.', amount: 5000, months: 24, type: 'offer', color: 'mint', targetGroup: 'military' },
  { id: 'learning-offer', memberNumber: '128', purpose: 'learning', title: 'Make room for someone to learn.', story: 'An interest-free loan offer for courses, tools, or learning materials. Eight monthly repayments.', amount: 800, months: 8, type: 'offer', color: 'ice' },
  { id: 'installment-circle', memberNumber: '129', purpose: 'housing', title: 'I can lighten an existing loan payment.', story: 'Non-repayable support toward an existing F2F installment. Choose the loan payment you would like to help with.', amount: 200, months: 0, type: 'payment-offer', color: 'sky' }
].map((card, index) => ({ ...card, ...narratives[card.id], portrait: index + 1 }));
const isOffer = card => ['offer', 'payment-offer'].includes(card.type);
const isRepayable = card => ['loan', 'offer'].includes(card.type);
const profileLabels = { member: 'Anonymous member #108', neighbor: 'Anonymous neighbor #108', helper: 'Anonymous helper #108' };
const profileIntents = { both: 'Ask for help & offer a hand', ask: 'Explore a little support', help: 'Find ways to help' };
const profileBios = { community: 'A little structure. A lot of heart. Exploring how a community can help each other move forward.', plans: 'Clear plans, thoughtful questions, and small steps toward a stronger community.', forward: 'Looking for practical ways to offer a hand and keep good things moving forward.' };
const freshProfile = () => ({ alias: 'member', color: 'sky', intent: 'both', bio: 'community', focus: 'everyone', interests: ['teachers', 'college', 'essentials'] });
function validProfile(profile) {
  return profile && typeof profile === 'object' && !Array.isArray(profile)
    && Object.keys(profile).every(key => ['alias', 'color', 'intent', 'bio', 'focus', 'interests'].includes(key))
    && Object.hasOwn(profileLabels, profile.alias) && ['sky', 'mint', 'ice'].includes(profile.color)
    && Object.hasOwn(profileIntents, profile.intent) && Object.hasOwn(profileBios, profile.bio)
    && Object.hasOwn(supportGroups, profile.focus) && Array.isArray(profile.interests)
    && profile.interests.length <= Object.keys(purposes).length && new Set(profile.interests).size === profile.interests.length
    && profile.interests.every(key => Object.hasOwn(purposes, key));
}
const freshState = () => ({ session: false, requests: [], contributions: {}, payments: {}, repayments: {}, lastRepayment: null, activity: [], comments: {}, chats: {}, demoIdentities: {}, profile: freshProfile() });
const getLoan = id => loans.find(loan => loan.id === id);
const memberNumbers = { morgan: '014', jules: '022', 'open-offer': '041', sam: '063', alex: '075', 'payment-offer': '088', classroom: '091', 'teacher-offer': '095', 'storm-help': '097' };
function memberLabel(card) {
  if (state.requests.some(item => item.id === card.id)) return `${profileLabels[state.profile.alias]} (you)`;
  return `Anonymous ${isOffer(card) ? 'helper' : 'member'} #${memberNumbers[card.id] || card.memberNumber || '100'}`;
}
function anonymizeLegacyText(text) {
  const labels = { Morgan: '#014', Jules: '#022', Taylor: '#041', Sam: '#063', Alex: '#075', Casey: '#088' };
  return text.replace(/\b(Morgan|Jules|Taylor|Sam|Alex|Casey)\b/g, name => `anonymous member ${labels[name]}`);
}
function validMessage(item) { return item && typeof item.body === 'string' && item.body.trim().length > 0 && item.body.length <= 280 && typeof item.at === 'string' && item.at.length <= 80; }
function validPost(card) {
  return card && typeof card.id === 'string' && /^request-[a-zA-Z0-9-]{1,48}$/.test(card.id)
    && typeof card.shareCode === 'string' && /^[a-zA-Z0-9-]{1,48}$/.test(card.shareCode)
    && ['loan', 'payment', 'offer', 'payment-offer'].includes(card.type) && Object.hasOwn(purposes, card.purpose)
    && ['direct', 'community'].includes(card.audience) && !(card.audience === 'direct' && isOffer(card))
    && typeof card.title === 'string' && card.title.length <= 70 && typeof card.story === 'string' && card.story.length <= 350
    && Number.isInteger(card.amount) && card.amount >= 25 && card.amount <= 5000
    && Number.isInteger(card.months) && (isRepayable(card) ? card.months >= 1 && card.months <= 24 : card.months === 0)
    && Object.hasOwn(supportGroups, card.targetGroup) && ['none', ...serviceGroups].includes(card.claim)
    && (card.claim === 'none' || card.identityStatus === 'simulated')
    && (card.type !== 'payment' || (getLoan(card.loanId) && card.amount === getLoan(card.loanId).due));
}
let state = freshState();
let storageWarning = '';
try {
  const raw = localStorage.getItem(STORAGE);
  const saved = raw ? JSON.parse(raw) : null;
  if (saved && Array.isArray(saved.requests) && Array.isArray(saved.activity) && saved.contributions && saved.payments) {
    state.session = saved.session === true;
    state.requests = saved.requests.map(item => item && ({ ...item, targetGroup: item.targetGroup ?? 'everyone', claim: item.claim ?? 'none', title: typeof item.title === 'string' ? anonymizeLegacyText(item.title) : item.title, story: typeof item.story === 'string' ? anonymizeLegacyText(item.story) : item.story })).filter(validPost);
    state.activity = saved.activity.filter(item => item && typeof item.title === 'string' && item.title.length <= 200 && Number.isInteger(item.amount) && item.amount >= 0 && typeof item.date === 'string').map(item => ({ ...item, title: anonymizeLegacyText(item.title) }));
    state.contributions = Object.fromEntries(Object.entries(saved.contributions).filter(([id, amount]) => /^[a-zA-Z0-9-]{1,60}$/.test(id) && Number.isInteger(amount) && amount >= 0 && amount <= 5000));
    state.payments = Object.fromEntries(loans.map(loan => [loan.id, Number.isInteger(saved.payments[loan.id]) && saved.payments[loan.id] >= 0 && saved.payments[loan.id] <= loan.due - loan.paid ? saved.payments[loan.id] : 0]));
    const repaid = saved.repayments?.['F2F-1080'];
    if (repaid !== undefined) {
      if (Number.isInteger(repaid) && repaid >= 0 && repaid <= 80 - state.payments['F2F-1080']) state.repayments['F2F-1080'] = repaid;
      else storageWarning = 'Saved repayment data was invalid and was not loaded.';
    }
    const receipt = saved.lastRepayment;
    if (receipt && receipt.loanId === 'F2F-1080' && Number.isInteger(receipt.amount) && receipt.amount > 0 && receipt.amount <= (state.repayments['F2F-1080'] || 0) && paymentMethods.includes(receipt.method) && typeof receipt.at === 'string' && receipt.at.length <= 80) state.lastRepayment = { loanId: receipt.loanId, amount: receipt.amount, method: receipt.method, at: receipt.at };
    const validThreadId = id => /^[a-zA-Z0-9-]{1,60}$/.test(id);
    state.comments = Object.fromEntries(Object.entries(saved.comments || {}).filter(([id, items]) => validThreadId(id) && Array.isArray(items)).map(([id, items]) => [id, items.filter(validMessage)]));
    state.chats = Object.fromEntries(Object.entries(saved.chats || {}).filter(([id, chat]) => validThreadId(id) && chat && ['requested', 'open'].includes(chat.stage) && Array.isArray(chat.messages)).map(([id, chat]) => [id, { stage: chat.stage, messages: chat.messages.filter(item => validMessage(item) && ['you', 'demo'].includes(item.from)) }]));
    state.demoIdentities = Object.fromEntries(serviceGroups.filter(group => ['pending', 'simulated'].includes(saved.demoIdentities?.[group])).map(group => [group, saved.demoIdentities[group]]));
    if (saved.profile !== undefined) {
      if (validProfile(saved.profile)) state.profile = saved.profile;
      else storageWarning = 'Saved profile settings were invalid. Your default preview profile has been restored.';
    }
    if (state.requests.length !== saved.requests.length || state.activity.length !== saved.activity.length) storageWarning = 'Some saved entries were invalid and were not loaded.';
  } else if (saved) storageWarning = 'Saved data could not be read. A fresh preview has been opened.';
  else if (localStorage.getItem('f2f-demo-v1')) storageWarning = 'A fresh preview has been opened. Activity from the earlier prototype has not been carried over.';
} catch {
  storageWarning = 'Device storage is unavailable or unreadable. Changes will last only for this visit.';
}
let filter = 'all';
let search = '';
let categoryFilter = 'all';
let groupFilter = 'all';
let supportFilter = 'all';
let view = 'community';
let sharingCard;
let installPrompt;
let toastTimer;
let pendingConfirmation;
const cards = () => [...state.requests, ...seed];
const paymentStatus = loan => {
  const added = (state.payments[loan.id] || 0) + (state.repayments[loan.id] || 0);
  return { covered: loan.paid + added, remaining: loan.due - loan.paid - added, balance: loan.balance - added };
};
const fundedAmount = card => card.type === 'payment' ? paymentStatus(getLoan(card.loanId)).covered : Math.min(card.amount, (card.funded || 0) + (state.contributions[card.id] || 0));
function persist() {
  try { localStorage.setItem(STORAGE, JSON.stringify(state)); return true; }
  catch { notify('Device storage is unavailable. This change will last only for this visit.'); return false; }
}
function notify(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  toastTimer = setTimeout(() => { $('#toast').hidden = true; }, 6500);
}
function cancelConfirmation() { pendingConfirmation = undefined; $('#confirmation').close(); }
function closeDialog() { cancelConfirmation(); $('#dialog').close(); }
function showDialog(html) { $('#dialog-content').innerHTML = html; $('#dialog').showModal(); }
function requestConfirmation(title, description, commit) {
  pendingConfirmation = commit;
  $('#confirmation-content').innerHTML = `<span class="eyebrow">BEFORE YOU CONTINUE</span><h2 id="confirmation-title">${escapeHtml(title)}</h2><p id="confirmation-description">${escapeHtml(description)}</p><div class="confirmation-note"><strong>This is a product preview.</strong><p>People, listings, balances, and replies are fictional. Nothing is submitted to a lender, published to a live community, sent to a member, or paid. Changes stay in this browser.</p></div><div class="confirmation-actions"><button class="button secondary" data-action="cancel-action">Go back</button><button class="button" data-action="confirm-action">Continue in preview ↗</button></div>`;
  $('#confirmation').showModal();
  $('#confirmation [data-action="cancel-action"]').focus();
}
function enter(destination = 'app') {
  state.session = true;
  const saved = persist();
  closeDialog();
  if (location.hash === `#${destination}`) render();
  else location.hash = destination;
  return saved;
}
function loanSnapshot(loan) {
  const status = paymentStatus(loan);
  return `<div class="loan-snapshot"><div><span class="eyebrow">EXISTING F2F LOAN · ${loan.id}</span><strong>${escapeHtml(loan.name)} · ${loan.title}</strong><small>${loan.installment} · 0% interest</small></div><div class="loan-numbers"><span><strong>${money(status.covered)} / ${money(loan.due)}</strong> installment covered</span><span><strong>${money(status.remaining)}</strong> left on this installment</span><span><strong>${money(status.balance)}</strong> principal remaining</span></div><progress value="${status.covered}" max="${loan.due}" aria-label="Installment covered for ${loan.id}"></progress></div>`;
}
function labelFor(card) {
  return { loan: 'Request · interest-free loan', payment: 'Request · help an F2F payment', offer: 'Offer · interest-free loan', 'payment-offer': 'Offer · help an F2F payment' }[card.type];
}
function communityTags(card) {
  return `<div class="community-tags"><span>${purposes[card.purpose].label}</span>${card.targetGroup && card.targetGroup !== 'everyone' ? `<span class="focus-tag">Support focus: ${supportGroups[card.targetGroup]}</span>` : ''}${serviceGroups.includes(card.claim) ? `<span class="identity-tag">${supportGroups[card.claim]}</span><span class="not-verified">Not verified</span>` : ''}</div>`;
}
function portraitPath(card) {
  if (card.audience) return '';
  const person = seed.find(item => item.id === card.id || (card.shareCode && item.shareCode === card.shareCode));
  return person ? `./assets/portraits/neighbor-${String(person.portrait).padStart(2, '0')}.jpg` : '';
}
function portraitHtml(card, eager = false) {
  const path = portraitPath(card);
  return path ? `<img class="neighbor-photo" src="${path}" alt="" width="378" height="335" loading="${eager ? 'eager' : 'lazy'}" decoding="async">` : '<span class="portrait-placeholder" aria-hidden="true">108<span>A neighbor, like you.</span></span>';
}
function fullStoryHtml(card) {
  const original = seed.find(item => item.id === card.id);
  return `<div class="full-story">${portraitPath(card) ? `<div class="story-portrait">${portraitHtml(card, true)}</div><p class="portrait-caption">AI-generated portrait · Fictional community story</p>` : ''}<span class="eyebrow">${isOffer(card) ? 'WHY I WANT TO HELP' : 'THE STORY BEHIND THE ASK'}</span>${(original?.fullStory || [card.story]).map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('')}</div>`;
}
const perspectives = [
  { id: 'bicycle-repair', role: 'A borrower’s perspective', quote: 'I would rather explain a useful plan than prove I have had a bad enough week.', note: 'A dependable commute, with a small amount and a clear way to repay.' },
  { id: 'teacher-offer', role: 'A lender’s perspective', quote: 'I can offer a hand without pretending a loan is the right answer for everyone.', note: 'An offer that starts with questions, not pressure to accept.' },
  { id: 'jules', role: 'A payment-help perspective', quote: 'Sometimes I do not need a new beginning. I just need this month to be a little lighter.', note: 'A gift toward an existing installment, not another debt to carry.' },
  { id: 'tuition-gap', role: 'A student’s perspective', quote: 'The next chapter should start with a plan I understand.', note: 'A defined college-expense gap, with the full repayment schedule in view.' },
  { id: 'installment-circle', role: 'A contributor’s perspective', quote: 'I might not cover the whole payment. My part can still have a clear purpose.', note: 'Smaller contributions tied to one specific F2F loan installment.' },
  { id: 'trade-tools', role: 'A fresh-start perspective', quote: 'One useful tool. One honest conversation. A next step I can work toward.', note: 'Practical support for learning a trade, without promising an outcome.' }
];
function storiesTeaser() {
  return `<section class="story-preview page-width"><div class="section-heading"><div><span class="eyebrow">MORE THAN A NUMBER</span><h2>Every ask has a story.<br>So does every offer.</h2></div><a class="text-button" href="#stories">Stories & perspectives ↗</a></div><p class="story-disclosure">Fictional neighbors, original stories, AI-generated portraits. An illustration of the community F2F is designed to make possible.</p><div class="story-teasers">${['bicycle-repair', 'teacher-laptop', 'installment-circle'].map(id => { const card = seed.find(item => item.id === id); return `<article><button class="teaser-photo" data-action="detail" data-id="${id}" aria-label="Read the story: ${escapeHtml(card.title)}">${portraitHtml(card)}</button><span class="eyebrow">${isOffer(card) ? 'OFFERING A HAND' : 'ASKING FOR A HAND'}</span><h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.story)}</p><button class="text-button" data-action="detail" data-id="${id}">Read the full story ↗</button></article>`; }).join('')}</div></section>`;
}
function storiesView() {
  return `<section class="stories-page page-width"><div class="stories-hero"><div><a class="text-button" href="#home">← The F2F idea</a><span class="eyebrow">STORIES & ILLUSTRATIVE TESTIMONIALS</span><h1>A little help.<br>A whole next <em>chapter.</em></h1><p>Behind a number is a workday, a classroom, a kitchen table. F2F begins with a simple idea: clear plans and people willing to show up for one another.</p><div class="hero-actions"><button class="button" data-action="browse">Find a story to support ↗</button><button class="text-button" data-action="request" data-audience="direct">Start with your own circle →</button></div></div><div class="stories-mosaic" aria-hidden="true">${[seed[9], seed[7], seed[1], seed[10]].map(card => portraitHtml(card, true)).join('')}</div></div><div class="stories-disclosure" role="note"><strong>Imagined perspectives. Not customer reviews.</strong><p>These are original fictional scenarios and illustrative testimonials, not statements from real members or claims of actual results. All portraits are AI-generated. No loans, payments, or messages happen in this preview.</p></div><div class="perspective-grid">${perspectives.map((item, index) => { const card = seed.find(post => post.id === item.id); return `<article class="perspective-card"><div class="perspective-photo">${portraitHtml(card)}</div><div><span class="eyebrow">0${index + 1} · ${item.role}</span><blockquote>“${item.quote}”</blockquote><p>${item.note}</p><div class="perspective-person">${memberLabel(card)}<span>${isRepayable(card) ? 'Interest-free loan · Principal repayable' : 'Help with an existing loan payment · A gift'}</span></div><button class="text-button" data-action="detail" data-id="${card.id}">Explore this ${isOffer(card) ? 'offer' : 'request'} & story ↗</button></div></article>`; }).join('')}</div><div class="stories-closing"><span class="eyebrow">YOUR PEOPLE. YOUR WAY FORWARD.</span><h2>Help that starts<br>with understanding.</h2><p>Ask people you know, meet a wider community, or make room for someone else’s next step. A loan is a responsibility to repay. A payment gift is a different kind of help.</p><div class="hero-actions"><button class="button" data-action="browse">Explore the community ↗</button><button class="button secondary" data-action="offer">Offer a hand ↗</button></div></div></section>`;
}
function cardHtml(card) {
  const funded = fundedAmount(card);
  const available = Math.max(0, card.amount - (state.contributions[card.id] || 0));
  return `<article class="community-card ${isOffer(card) ? 'offering' : 'asking'}"><button class="card-photo ${escapeHtml(card.color || 'sky')}" data-action="detail" data-id="${escapeHtml(card.id)}" aria-label="Read the full story: ${escapeHtml(card.title)}">${portraitHtml(card)}<span class="photo-badge">${isOffer(card) ? '↗ OFFERING A HAND' : '＋ ASKING FOR A HAND'}</span><span class="photo-category">${card.audience ? 'Your post' : purposes[card.purpose].label}</span></button>
    <div class="card-content"><span class="eyebrow">${labelFor(card)}</span><h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.story)}</p><div class="card-person"><span class="mini-avatar ${escapeHtml(card.color || 'sky')}" aria-hidden="true">●</span><span>${memberLabel(card)}<small>${card.audience === 'direct' ? 'Friends & family link · forwardable' : 'Community member · Name hidden'}</small></span></div>${communityTags(card)}
    ${card.type === 'payment' ? `<div class="loan-reference">${card.loanId} · ${getLoan(card.loanId).installment}</div>` : ''}
    ${isOffer(card) ? `<div class="offer-amount">${money(available)} <span>${isRepayable(card) ? 'offered at 0% interest' : 'available for non-repayable payment help'}</span></div>` : `<div class="progress-label"><strong>${money(funded)} <span>of ${money(card.amount)}</span></strong><span>${Math.round(funded / card.amount * 100)}%</span></div><progress value="${funded}" max="${card.amount}" aria-label="Support for ${escapeHtml(card.title)}"></progress>`}
    <div class="card-bottom"><span>${isRepayable(card) ? `${card.months} months · repayable` : 'Payment help · not repayable'}</span><button class="text-button" data-action="detail" data-id="${escapeHtml(card.id)}">${isOffer(card) ? 'Respond to offer' : 'View request'} ↗</button></div><div class="card-connections"><button class="text-button" data-action="chat" data-id="${escapeHtml(card.id)}">Start a conversation</button><button class="text-button" data-action="detail" data-id="${escapeHtml(card.id)}">Comments (${1 + (state.comments[card.id]?.length || 0)})</button></div>${!isOffer(card) ? `<button class="card-share" data-action="share" data-id="${escapeHtml(card.id)}">Share request ↗</button>` : ''}</div></article>`;
}
function serviceSection() {
  return `<section class="service-section page-width" id="service"><div><div class="eyebrow">A DEDICATED PLACE TO CONNECT</div><h2>Military & first responders</h2><p>A place for military families and first responders to find support, offer a hand, and plan the next step.</p></div><div class="service-options"><button data-action="discover" data-group="military"><span>↗</span><strong>Military community</strong><small>See who is asking and offering.</small></button><button data-action="discover" data-group="responders"><span>＋</span><strong>First responders</strong><small>Find a need or offer a hand.</small></button></div><small>Community affiliations are unverified. A support preference is not a determination of eligibility.</small></section>`;
}
function landing() {
  return `<section class="hero page-width"><div class="hero-copy"><div class="eyebrow"><span class="status-dot"></span> PERSONAL LENDING. COMMUNITY HEART.</div><h1>Your people.<br>Your community.<br>Your way <em>forward.</em></h1><p>The clarity of a loan. The care of a community. Find requests and offers, ask friends or family, or help with an existing F2F payment.</p><div class="hero-actions"><button class="button" data-action="browse">Search the community <span>↗</span></button><button class="text-button" data-action="request">Ask friends or family →</button></div><div class="hero-footnote"><div class="avatar-stack"><span>01</span><span>02</span><span>03</span><span>04</span></div><span>Interest-free loans. Payment support.<br><strong>Different ways to show up for each other.</strong></span></div></div>
    <div class="hero-visual"><img class="hero-watermark" src="./assets/f2f-logo.png" alt=""><div class="visual-note">CLEAR PLANS.<br>HUMAN CONNECTIONS.</div><div class="finance-card"><div class="finance-card-header"><img src="./assets/f2f-logo.png" alt="" width="34" height="34"><span>A NEXT STEP, TOGETHER</span><span class="demo-pill">0% INTEREST</span></div><span class="eyebrow">A RELIABLE RIDE. A FRESH START.</span><h3>Back on the road.<br>On to better things.</h3><div class="finance-amount">$550 <span>of $800</span></div><progress value="550" max="800" aria-label="Loan request 69 percent supported"></progress><div class="finance-terms"><span>0% interest</span><span>8 monthly repayments</span></div><div class="finance-people"><span>↗</span> A clear request. A plan to repay.</div></div><div class="floating-note"><span class="note-icon">✓</span><div>A payment, a little lighter.<small>$25 toward member #075’s F2F installment · payment support</small></div></div><div class="visual-label"><span>f2f</span> YOUR PEOPLE. YOUR WAY FORWARD.</div></div></section>
    <section class="belief-bar"><span>More human. More connected.</span><span>↗ <strong>Interest-free loans</strong></span><span>♡ <strong>Help an F2F payment</strong></span><span>⇄ <strong>Your circle + community</strong></span></section>
    <section class="section page-width" id="how"><div class="section-heading"><div><div class="eyebrow">TWO WAYS TO ASK. MANY WAYS TO HELP.</div><h2>Start with your people.<br>Or find a wider circle.</h2></div><p>A clear ask and a clear kind of help.<br>No social integration or contacts needed.</p></div><div class="path-grid">
      <article><span class="path-number">01 / ASK YOUR CIRCLE</span><span class="path-icon">↗</span><h3>People you already know.</h3><p>Make a clear ask and choose SMS, email, Facebook, or device sharing. Start with the people who know you best.</p><button class="text-button" data-action="request" data-audience="direct">Create a shareable request →</button></article>
      <article><span class="path-number">02 / ASK THE COMMUNITY</span><span class="path-icon">＋</span><h3>Make room for more kindness.</h3><p>Bring your request to a wider circle. Ask for an interest-free loan or a little help with an existing F2F payment.</p><button class="text-button" data-action="request" data-audience="community">Ask the community →</button></article>
      <article><span class="path-number">03 / OFFER A HAND</span><span class="path-icon">⇄</span><h3>Put your good intentions to work.</h3><p>Offer an interest-free loan or help cover part of an F2F payment. Find a request that matters to you, or start with an offer.</p><button class="text-button" data-action="offer">Offer a hand →</button></article>
    </div></section>
    <section class="community-section" id="community"><div class="page-width"><div class="section-heading"><div><div class="eyebrow">FIND WHO’S ASKING. FIND WHO’S OFFERING.</div><h2>A community around everyday needs.</h2></div><button class="text-button" data-action="browse">Explore the community ↗</button></div><form class="public-search" id="public-search"><label for="public-query">What kind of help are you looking for?</label><div><input id="public-query" name="query" type="search" maxlength="80" placeholder="Try college, medical, classroom, or car repair"><button class="button" type="submit">Search community ↗</button></div></form><div class="discovery-chips">${['teachers', 'college', 'medical', 'emergency'].map(key => `<button data-action="discover" data-category="${key}">${purposes[key].label} ↗</button>`).join('')}</div><p class="section-intro">Find a need you understand. Ask a question, explore the terms, and see where a little support could make a difference.</p><div class="card-grid">${seed.slice(0, 3).map(cardHtml).join('')}</div></div></section>
    ${serviceSection()}
    ${storiesTeaser()}<section class="about-section page-width" id="about"><div class="eyebrow">A LITTLE STRUCTURE. A LOT OF HEART.</div><h2>Borrow with a plan.<br>Help with <em>a purpose.</em></h2><p>An interest-free loan is repayable. Helping with someone’s F2F payment is a non-repayable contribution toward their existing loan installment — not a new debt. F2F brings both ideas into one people-powered concept.</p><button class="button light" data-action="login">Find your next step ↗</button><img class="about-mark" src="./assets/f2f-logo.png" alt=""></section>
    `;
}
function ledgerView() {
  return `<div class="board-heading"><div><div class="eyebrow">CLARITY FOR EVERY INSTALLMENT</div><h2>F2F loan payments</h2></div><span class="local-label">A clear view of every payment</span></div><p class="section-intro">Payment help is a gift toward an existing loan, not another loan. See installment progress, remaining principal, and where a little help can make a difference.</p><div class="ledger-grid">${loans.map(loan => `<article class="ledger-card">${loanSnapshot(loan)}<button class="button secondary wide" data-action="help-payment" data-loan="${loan.id}" ${paymentStatus(loan).remaining === 0 ? 'disabled' : ''}>${paymentStatus(loan).remaining === 0 ? 'Installment covered' : 'Help this payment ↗'}</button></article>`).join('')}</div>`;
}
function discoveryControls() {
  const service = view === 'service';
  return `${service ? '<div class="service-intro"><span class="eyebrow">MILITARY & FIRST RESPONDERS</span><h2>Support the people who serve.</h2><p>Explore requests and offers for military families and first responders. Affiliations are unverified; support focus is a preference, not eligibility.</p></div>' : ''}
    <div class="board-heading"><div><div class="eyebrow">${view === 'mine' ? 'YOUR REQUESTS. YOUR NEXT STEPS.' : 'ASK FOR A HAND. OFFER ONE BACK.'}</div><h2>${view === 'mine' ? 'My requests & offers' : service ? 'Service community board' : 'Search the community'}</h2></div><label class="search"><span aria-hidden="true">⌕</span><input id="search" type="search" maxlength="80" placeholder="Search needs & offers" aria-label="Search community needs and offers" value="${escapeHtml(search)}"></label></div>
    <p class="search-help">Start with a need such as “college” or “medical.” Choose who is asking or offering, then narrow by category, support focus, and kind of help.</p><div class="board-story-note"><span>Fictional neighbors & stories · AI-generated portraits, not member photos</span><a class="text-button" href="#stories">Stories & perspectives ↗</a></div>
    <div class="filters" role="group" aria-label="Who is asking or offering">${[['all', 'All posts'], ['requests', 'People asking'], ['offers', 'People offering']].map(([key, label]) => `<button data-action="filter" data-filter="${key}" class="${filter === key ? 'active' : ''}" aria-pressed="${filter === key}">${label}</button>`).join('')}</div>
    <div class="discovery-filters"><label>Reason for help<select id="category-filter"><option value="all">All categories</option>${Object.entries(purposes).map(([key, item]) => `<option value="${key}" ${categoryFilter === key ? 'selected' : ''}>${item.label}</option>`).join('')}</select></label>
    <label>Community / support focus<select id="group-filter"><option value="${service ? 'service' : 'all'}">${service ? 'Military + first responders' : 'All communities'}</option>${Object.entries(supportGroups).filter(([key]) => key !== 'everyone' && (!service || key !== 'teachers')).map(([key, label]) => `<option value="${key}" ${groupFilter === key ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
    <label>Kind of help<select id="support-filter"><option value="all">Loans + payment help</option><option value="loan" ${supportFilter === 'loan' ? 'selected' : ''}>Interest-free loans</option><option value="payment" ${supportFilter === 'payment' ? 'selected' : ''}>Help an F2F payment</option></select></label></div>
    <div class="results-bar"><p id="results-summary" role="status" aria-live="polite"></p><button class="text-button" data-action="clear-filters">Clear filters</button></div><div id="board" class="card-grid"></div>`;
}
function allocationHtml(amount) {
  const allocations = allocateRepayment(amount);
  if (!allocations) return '<p class="fine-print" role="status">Enter a whole-dollar amount to see the allocation.</p>';
  return `<div class="allocation"><div class="allocation-heading"><strong>Example contributor split</strong><span>${money(amount)} total</span></div><ul>${allocations.map(item => `<li><span>${item.label}<small>${item.weight}% share of the original funding</small></span><strong>${currencyWithCents(item.cents)}</strong></li>`).join('')}</ul><p class="fine-print">Illustration only: proportional to example funding shares, not a decided repayment policy. The allocations sum exactly to ${money(amount)}.</p></div>`;
}
function repaymentWalkthrough() {
  return `<article class="profile-panel repayment-walkthrough"><span class="eyebrow">ONE PAYMENT. A CLEAR PATH.</span><h3>How a payment could work.</h3><p>A $50 borrower repayment can be split among the people who funded the loan. It repays existing principal; it is not a new gift or a new loan.</p>${allocationHtml(50)}<ol class="payment-journey"><li><strong>Choose a method</strong><span>Zelle, PayPal, Venmo, or Cash App are potential future options.</span></li><li><strong>A proposed holding step</strong><span>The concept is for F2F to escrow funds before allocation. No escrow or custody service exists here.</span></li><li><strong>Allocate & distribute</strong><span>Review each share before the planned transfers to contributors.</span></li></ol><p class="fine-print">Product concept only. F2F does not hold or move funds. These services are not connected or endorsed.</p>${state.lastRepayment ? `<div class="repayment-receipt"><strong>Latest repayment preview · ${money(state.lastRepayment.amount)}</strong><small>${escapeHtml(state.lastRepayment.method)} selected · ${escapeHtml(state.lastRepayment.at)}</small><span>No real payment occurred.</span></div>` : ''}</article>`;
}
function repaymentDialog() {
  const loan = getLoan('F2F-1080');
  const remaining = paymentStatus(loan).remaining;
  if (!remaining) { notify('This installment is already covered. No additional repayment is available.'); return; }
  const amount = Math.min(50, remaining);
  showDialog(`<span class="eyebrow">BORROWER REPAYMENT</span><h2 id="dialog-title">One payment.<br>Shared progress.</h2><p>Repay part of your existing loan principal. This is separate from making a non-repayable gift toward someone else’s payment.</p>${loanSnapshot(loan)}<form id="repayment-form"><div class="form-row"><label>Payment amount ($)<input name="amount" type="number" min="1" max="${remaining}" step="1" value="${amount}" required></label><label>Potential payment method<select name="method">${paymentMethods.map(method => `<option>${method}</option>`).join('')}</select></label></div><div id="repayment-allocation" aria-live="polite">${allocationHtml(amount)}</div><div class="modal-callout"><strong>Planned, not connected.</strong><p>No funds are held, escrowed, or transferred. Payment methods are potential future options, not connected or endorsed services. Do not enter bank details.</p></div><button class="button wide" type="submit">Review payment ↗</button></form>`);
}
function profileView() {
  const profile = state.profile;
  const ownLoan = getLoan('F2F-1080');
  const payment = paymentStatus(ownLoan);
  const support = state.activity.filter(item => item.kind !== 'repayment').reduce((sum, item) => sum + item.amount, 0);
  const conversations = Object.values(state.chats).filter(chat => chat.stage === 'open').length;
  return `<section class="profile-page" aria-labelledby="profile-title"><div class="profile-cover"><span class="eyebrow">YOUR CORNER OF THE COMMUNITY</span><img src="./assets/f2f-logo.png" alt="" width="90" height="90"><span class="profile-cover-note">A LITTLE STRUCTURE.<br>A LOT OF HEART.</span></div>
    <div class="profile-heading"><div class="profile-avatar ${profile.color}" aria-hidden="true">108</div><div><span class="eyebrow">YOUR COMMUNITY PROFILE</span><h2 id="profile-title">${profileLabels[profile.alias]}</h2><p>${profileIntents[profile.intent]}</p></div><div class="profile-heading-actions">${payment.remaining ? '<button class="button small" data-action="repay">Make a payment ↗</button>' : ''}<button class="button secondary small" data-action="edit-profile">Edit profile ↗</button></div></div>
    <div class="profile-grid"><div class="profile-main"><article class="profile-panel"><div class="eyebrow">A LITTLE ABOUT YOU</div><h3>Good neighbors. Clear intentions.</h3><p>${profileBios[profile.bio]}</p><div class="profile-facts"><span><small>Community label</small><strong>Anonymous · #108</strong></span><span><small>Support preference</small><strong>${supportGroups[profile.focus]}</strong></span><span><small>Identity status</small><strong>Not verified</strong></span></div><h4>Causes to explore</h4><div class="discovery-chips">${profile.interests.length ? profile.interests.map(key => `<button data-action="discover" data-category="${key}">${purposes[key].label} ↗</button>`).join('') : '<span class="local-label">Open to exploring every category.</span>'}</div><p class="fine-print">Support the causes you care about. Explore each category to find a place to start.</p></article>
    <article class="profile-panel profile-ripple"><div class="eyebrow">YOUR COMMUNITY RIPPLE</div><h3>Small steps, in one place.</h3><div class="profile-metrics"><span><strong>${state.requests.length}</strong><small>Requests & offers</small></span><span><strong>${money(support)}</strong><small>Support explored</small></span><span><strong>${conversations}</strong><small>Conversations explored</small></span></div><div class="profile-links"><button class="text-button" data-action="view" data-view="mine">My requests & offers ↗</button><button class="text-button" data-action="${profile.focus === 'everyone' ? 'browse' : 'discover'}" data-group="${profile.focus}">Explore my support focus ↗</button></div></article>
    <form class="profile-panel profile-editor" id="profile-form"><div class="eyebrow">MAKE YOURSELF AT HOME</div><h3>A profile that feels like you.</h3><p>Choose an anonymous label, a color, and the causes you care about. These preset preferences are saved only in this browser.</p><div class="form-row"><label for="profile-alias">Anonymous display label<select id="profile-alias" name="alias">${Object.entries(profileLabels).map(([key, label]) => `<option value="${key}" ${profile.alias === key ? 'selected' : ''}>${label}</option>`).join('')}</select></label><label>Avatar palette<select name="color">${[['sky', 'F2F blue'], ['mint', 'Community green'], ['ice', 'Soft slate']].map(([key, label]) => `<option value="${key}" ${profile.color === key ? 'selected' : ''}>${label}</option>`).join('')}</select></label></div>
    <label>How would you like to take part?<select name="intent">${Object.entries(profileIntents).map(([key, label]) => `<option value="${key}" ${profile.intent === key ? 'selected' : ''}>${label}</option>`).join('')}</select></label><label>Your community outlook<select name="bio">${Object.entries(profileBios).map(([key, label]) => `<option value="${key}" ${profile.bio === key ? 'selected' : ''}>${label}</option>`).join('')}</select></label><label>Support focus — a preference, not an affiliation<select name="focus">${Object.entries(supportGroups).map(([key, label]) => `<option value="${key}" ${profile.focus === key ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
    <fieldset class="profile-interests"><legend>Causes you would like to explore</legend>${Object.entries(purposes).map(([key, item]) => `<label class="checkbox"><input type="checkbox" name="interests" value="${key}" ${profile.interests.includes(key) ? 'checked' : ''}>${item.label}</label>`).join('')}</fieldset><p class="fine-print">Select any causes, or leave them open. Your preferences are not included in shared links.</p><button class="button" type="submit">Save changes ↗</button><p class="inline-status" id="profile-status" role="status">Your preferences stay in this browser.</p></form></div>
    <aside class="profile-sidebar"><article class="profile-panel profile-loan"><span class="eyebrow">A CLEAR PLAN TO REPAY</span><h3>Your loan overview</h3><span class="loan-reference">${ownLoan.id} · ${ownLoan.title}</span><div class="profile-balance">${money(payment.balance)}<small>remaining principal</small></div><div class="progress-label"><strong>${money(payment.covered)} <span>of ${money(ownLoan.due)} installment covered</span></strong></div><progress value="${payment.covered}" max="${ownLoan.due}" aria-label="Installment coverage"></progress><p>0% interest. ${money(payment.remaining)} remains on the current installment.</p><button class="button wide" data-action="repay" ${payment.remaining ? '' : 'disabled'}>${payment.remaining ? 'Make a payment ↗' : 'Installment covered'}</button><button class="text-button modal-share" data-action="view" data-view="payments">View all loan payments ↗</button></article>${repaymentWalkthrough()}
    <article class="profile-panel"><span class="eyebrow">CLEAR BOUNDARIES, MORE TRUST</span><h3>Your name stays yours.</h3><ul class="profile-boundaries"><li>Use an anonymous label on your posts and comments.</li><li>Profile preferences stay on this browser, not a public directory. Labels are not an authentication or anonymity guarantee.</li><li>Shared requests exclude your profile, interests, group preferences, reviews, and conversations.</li><li>Leaving does not erase saved preferences. Use Start fresh to clear this browser.</li></ul></article>
    <article class="profile-panel"><span class="eyebrow">COMMUNITY AFFILIATIONS</span><h3>A place to belong.</h3>${serviceGroups.map(group => `<div class="profile-review"><strong>${supportGroups[group]}</strong><small>${state.demoIdentities[group] === 'simulated' ? 'Review walkthrough complete · Not verified' : state.demoIdentities[group] === 'pending' ? 'Review walkthrough pending · Not verified' : 'No affiliation selected · Not verified'}</small></div>`).join('')}<p>Explore the review process when creating a post. Actual identity and eligibility verification are unavailable in this preview.</p><button class="text-button" data-action="request" data-audience="community">Create a community post ↗</button></article></aside></div></section>`;
}
function appView() {
  const total = state.activity.filter(item => item.kind !== 'repayment').reduce((sum, item) => sum + item.amount, 0);
  return `<section class="app-shell page-width"><div class="app-topline"><span class="eyebrow"><span class="status-dot"></span> YOUR COMMUNITY</span><div><button class="text-button" data-action="reset">Start fresh</button><button class="text-button" data-action="logout">Leave workspace ↗</button></div></div><div class="section-heading"><div><h1 class="app-title">Your people. Your next step.</h1><p>A clear request. A little support. A way forward together.</p></div><div class="app-actions"><button class="button secondary" data-action="offer">Offer help ↗</button><button class="button" data-action="request">Request help +</button></div></div>
    <div class="app-tabs" role="group" aria-label="Community sections">${[['community', 'Community board'], ['service', 'Military & first responders'], ['mine', 'My requests & offers'], ['payments', 'F2F loan payments'], ['profile', 'My profile']].map(([key, label]) => `<button class="${view === key ? 'active' : ''}" aria-pressed="${view === key}" data-action="view" data-view="${key}">${label}</button>`).join('')}</div>
    ${view === 'profile' ? profileView() : view === 'payments' ? ledgerView() : `${view === 'community' ? '<div class="ask-paths"><button data-action="request" data-audience="direct"><span>↗</span><strong>Ask people you know</strong><small>Preview a link. Choose how to share.</small></button><button data-action="request" data-audience="community"><span>＋</span><strong>Ask the community</strong><small>Make a clear ask to a wider circle.</small></button></div>' : ''}
    ${discoveryControls()}`}
    <div class="stats-grid"><div><span>Your support explored</span><strong>${money(total)}</strong><small>Across your saved activity</small></div><div><span>Your requests & offers</span><strong>${state.requests.length.toString().padStart(2, '0')}</strong><small>All your next steps, together</small></div><div><span>Interest on loans</span><strong>0<span>%</span></strong><small>Loan principal is repayable</small></div></div>
    <section class="activity-section"><div class="section-heading"><div><div class="eyebrow">YOUR COMMUNITY RIPPLE</div><h2>Your activity</h2></div><span class="local-label">Saved in this browser</span></div>${state.activity.length ? `<ul class="activity-list">${state.activity.map(item => `<li><span class="activity-icon">↗</span><div><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.date)} · Saved locally</small></div><strong>${money(item.amount)}</strong></li>`).join('')}</ul>` : '<div class="empty-state"><span>↗</span><h3>Your next good thing starts here.</h3><p>Explore a request or respond to an offer. Keep your next steps together in one place.</p></div>'}</section></section>`;
}
function matchingCards() {
  const pool = view === 'mine' ? state.requests : cards().filter(card => card.audience !== 'direct');
  const inGroup = (card, group) => card.claim === group || card.targetGroup === group || (group === 'teachers' && card.purpose === 'teachers');
  return pool.filter(card => (filter === 'all' || (filter === 'requests' && !isOffer(card)) || (filter === 'offers' && isOffer(card)))
    && (categoryFilter === 'all' || card.purpose === categoryFilter)
    && (supportFilter === 'all' || (supportFilter === 'loan') === isRepayable(card))
    && (view !== 'service' || serviceGroups.some(group => inGroup(card, group)))
    && (['all', 'service'].includes(groupFilter) || inGroup(card, groupFilter))
    && `${card.title} ${card.story} ${(seed.find(item => item.id === card.id)?.fullStory || []).join(' ')} ${purposes[card.purpose].label} ${supportGroups[card.targetGroup] || ''} ${supportGroups[card.claim] || ''} ${memberLabel(card)}`.toLowerCase().includes(search.trim().toLowerCase()));
}
function updateBoard() {
  const matches = matchingCards();
  const asking = matches.filter(card => !isOffer(card)).length;
  $('#results-summary').textContent = `${matches.length} ${matches.length === 1 ? 'result' : 'results'} · ${asking} asking · ${matches.length - asking} offering`;
  $('#board').innerHTML = matches.length ? matches.map(cardHtml).join('') : '<div class="empty-state full-width"><h3>No stories here yet.</h3><p>Try a different search or start a request or offer.</p><button class="text-button" data-action="clear-filters">Show all stories →</button></div>';
}
function discussionHtml(card, status = '') {
  const comments = state.comments[card.id] || [];
  return `<div class="discussion-heading"><div><span class="eyebrow">COMMUNITY DISCUSSION</span><h3>Questions. Encouragement. Connection.</h3></div><button class="button secondary small" data-action="chat" data-id="${escapeHtml(card.id)}">Start a conversation ↗</button></div><p class="discussion-context">Comments belong to this post. Conversations have their own request and acceptance steps.</p>
    <h4>Community comments</h4><div class="comment-list" aria-live="polite"><article class="comment"><strong>Anonymous member #031 <span>Sample comment</span></strong><p>${isRepayable(card) ? 'Could you explain the repayment schedule before someone offers a hand?' : 'Can a helper contribute to just part of this installment?'}</p></article>${comments.map(item => `<article class="comment"><strong>${profileLabels[state.profile.alias]} (you) <span>Saved comment</span></strong><p>${escapeHtml(item.body)}</p><small>${escapeHtml(item.at)} · Saved locally</small></article>`).join('')}</div>
    <form id="comment-form" data-id="${escapeHtml(card.id)}"><label for="comment-body">Add a comment<textarea id="comment-body" name="body" maxlength="280" rows="2" required placeholder="Encouragement or a question. No names, contact, ID, or sensitive details."></textarea></label><button class="button secondary" type="submit">Post comment</button><p class="inline-status" id="comment-status" role="status">${escapeHtml(status || 'Keep it kind. Ask a question or offer encouragement.')}</p></form>`;
}
function conversationDialog(id) {
  const card = findCard(id);
  if (!card) { notify('Open a valid demo post before starting a conversation.'); return; }
  const chat = state.chats[id];
  const stage = chat?.stage;
  closeDialog();
  showDialog(`<div class="eyebrow">A LITTLE CONVERSATION GOES A LONG WAY</div><h2 id="dialog-title">Talk through the next step.</h2><p>About “${escapeHtml(card.title)}” · ${memberLabel(card)}</p><p class="discussion-context">This conversation is separate from comments and shared links. Use invented text, not personal or sensitive details.</p>
    <ol class="chat-steps"><li class="${!stage ? 'current' : ''}">Request a conversation</li><li class="${stage === 'requested' ? 'current' : ''}">Preview acceptance</li><li class="${stage === 'open' ? 'current' : ''}">Talk through the details</li></ol><p class="chat-stage" role="status">${stage === 'open' ? 'Preview conversation · Messages stay in this browser' : stage === 'requested' ? 'Request saved locally · Not sent' : 'No conversation requested'}</p>
    ${!stage ? `<button class="button wide" data-action="request-chat" data-id="${escapeHtml(id)}">Request a conversation ↗</button>` : stage === 'requested' ? `<p class="fine-print">In a live service, the other member would choose whether to accept. Preview that next step here.</p><button class="button wide" data-action="accept-chat" data-id="${escapeHtml(id)}">Preview an accepted conversation</button>` : `<div class="chat-messages" aria-live="polite"><article class="chat-message demo"><strong>Sample conversation</strong><p>A conversation can make the next step clearer. Try asking about the repayment schedule or the kind of help needed.</p></article>${chat.messages.map(item => `<article class="chat-message ${item.from}"><strong>${item.from === 'you' ? `${profileLabels[state.profile.alias]} (you)` : 'Sample reply'}</strong><p>${escapeHtml(item.body)}</p><small>${escapeHtml(item.at)} · Saved locally</small></article>`).join('')}</div><form id="chat-form" data-id="${escapeHtml(id)}"><label for="chat-body">Your message<textarea id="chat-body" name="body" rows="2" maxlength="280" required placeholder="Try a question. No names or sensitive details."></textarea></label><button class="button wide" type="submit">Send message</button><p class="fine-print">Replies here are preset samples, not messages from a member.</p></form>`}`);
}
function identityPanel(group) {
  if (!serviceGroups.includes(group)) return '';
  const stage = state.demoIdentities[group];
  if (stage === 'simulated') return `<div class="identity-panel complete" role="status"><strong>${supportGroups[group]} review walkthrough</strong><p>Review walkthrough complete · <strong>Not verified.</strong> Actual verification is unavailable in this preview.</p></div>`;
  return `<div class="identity-panel"><strong>Preview the affiliation review process.</strong><p>Do not identify yourself or upload ID. Choose an invented persona only. This demonstration cannot verify identity, military service, first-responder status, or loan eligibility.</p>${stage === 'pending' ? `<ol><li>Fictional group selected: ${supportGroups[group]}</li><li>No evidence or documents are collected.</li><li>Acknowledge the simulation, then preview the status.</li></ol><label class="checkbox"><input id="identity-consent" type="checkbox"> I am trying a fictional persona, not asserting my actual identity or service.</label><button type="button" class="button secondary" data-action="complete-identity" data-group="${group}">Complete review walkthrough</button><small>Review pending in this browser only. Nothing has been submitted.</small>` : `<button type="button" class="button secondary" data-action="start-identity" data-group="${group}">Explore the review process</button>`}</div>`;
}
function sharePayload(card) {
  const params = new URLSearchParams({ v: '1', code: card.shareCode || `seed-${card.id.toLowerCase()}`, type: card.type });
  if (card.type === 'payment') params.set('loan', card.loanId);
  else { params.set('purpose', card.purpose); params.set('amount', String(card.amount)); params.set('months', String(card.months)); }
  return params;
}
function parseSharedRequest(hash = location.hash) {
  if (!hash.startsWith('#request?')) return null;
  if (hash.length > 300) return { error: true };
  const params = new URLSearchParams(hash.slice(9));
  const type = params.get('type');
  const required = type === 'payment' ? ['v', 'code', 'type', 'loan'] : ['v', 'code', 'type', 'purpose', 'amount', 'months'];
  if ([...params.keys()].length !== required.length || !required.every(key => params.getAll(key).length === 1) || params.get('v') !== '1' || !/^(?:seed-[a-z0-9-]{1,40}|[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/.test(params.get('code') || '')) return { error: true };
  const base = { id: `request-${params.get('code')}`, shareCode: params.get('code'), audience: 'direct', name: 'Anonymous requester', initials: 'F2F', color: 'sky', funded: 0 };
  if (type === 'payment') {
    const loan = getLoan(params.get('loan'));
    if (!loan) return { error: true };
    return { ...base, type, loanId: loan.id, purpose: 'essentials', amount: loan.due, months: 0, title: `Help ${loan.name} with an F2F payment.`, story: `A contribution toward ${loan.id}, ${loan.title.toLowerCase()}. This is a gift toward an existing installment, not a new loan.` };
  }
  const purpose = params.get('purpose');
  const amount = Number(params.get('amount'));
  const months = Number(params.get('months'));
  if (type !== 'loan' || !Object.hasOwn(purposes, purpose) || !/^\d+$/.test(params.get('amount')) || !Number.isInteger(amount) || amount < 25 || amount > 5000 || !/^\d+$/.test(params.get('months')) || !Number.isInteger(months) || months < 1 || months > 24) return { error: true };
  return { ...base, type, purpose, amount, months, title: purposes[purpose].title, story: purposes[purpose].story };
}
function shareUrl(card) {
  const url = new URL(location.href);
  url.search = '';
  url.hash = `request?${sharePayload(card)}`;
  return url.href;
}
function findCard(id) {
  const card = cards().find(item => item.id === id);
  if (card) return card;
  const loan = loans.find(item => `ledger-${item.id}` === id);
  if (loan) return { id, type: 'payment', loanId: loan.id, purpose: 'learning', title: `A hand with ${loan.name}'s installment.`, story: 'Help with an installment on this existing F2F loan. A contribution is a gift, not another debt.', amount: loan.due, months: 0, name: loan.name, initials: 'YO', color: 'ice' };
  const shared = parseSharedRequest();
  return shared && !shared.error && shared.id === id ? shared : null;
}
function supportForm(card) {
  const remaining = card.type === 'payment' ? paymentStatus(getLoan(card.loanId)).remaining : card.amount - fundedAmount(card);
  if (remaining <= 0) return '<div class="success-note">This request is fully supported in your preview.</div>';
  return `<form id="support-form" data-id="${escapeHtml(card.id)}"><label>Your ${card.type === 'loan' ? 'loan contribution' : 'payment contribution'} (USD)<input name="amount" type="number" min="1" max="${remaining}" step="1" value="${Math.min(25, remaining)}" required></label><button class="button wide" type="submit">${card.type === 'loan' ? 'Offer this amount' : 'Help this payment'} ↗</button></form>`;
}
function termsHtml(card) {
  return `<div class="modal-callout"><strong>${isRepayable(card) ? 'A repayable loan, at 0% interest.' : 'Payment help is a gift, not a new loan.'}</strong><p>${isRepayable(card) ? `${money(card.amount)} principal over ${card.months} months. Approximately ${money(card.amount / card.months)}/month; final payment adjusted. No interest or fees.` : 'A non-repayable contribution toward a specific installment on an existing F2F loan, with no new debt to the helper.'}</p></div>`;
}
function sharedView(card) {
  if (card.error) return '<section class="locked page-width"><div class="eyebrow">LET’S TRY A FRESH LINK</div><h1>This request link can’t be opened.</h1><p>It contains unsupported or invalid request details. Ask the sender for a fresh link.</p><button class="button" data-action="enter">Explore F2F instead ↗</button></section>';
  return `<section class="shared-page page-width"><div class="shared-heading"><img src="./assets/f2f-logo.png" alt="" width="56" height="56"><span class="eyebrow">A REQUEST FROM YOUR CIRCLE</span></div><div class="shared-layout"><div><h1>${escapeHtml(card.title)}</h1><p class="shared-story">${escapeHtml(card.story)}</p><div class="demo-notice"><p><strong>Anyone with this link can forward it.</strong> No identity is authenticated. This is an independent preview; activity does not sync with the sender. Private notes, profile preferences, and conversations are not included.</p></div>${termsHtml(card)}<button class="text-button" data-action="share" data-id="${escapeHtml(card.id)}">Share this request ↗</button></div><article class="shared-support"><span class="eyebrow">${card.type === 'loan' ? 'A CLEAR PLAN TO REPAY' : 'A SPECIFIC F2F PAYMENT'}</span>${card.type === 'payment' ? loanSnapshot(getLoan(card.loanId)) : `<div class="detail-amount">${money(card.amount)}<span>interest-free loan request</span></div><div class="progress-label"><strong>${money(fundedAmount(card))} <span>of ${money(card.amount)}</span></strong></div><progress value="${fundedAmount(card)}" max="${card.amount}" aria-label="Support on this device"></progress>`}${supportForm(card)}</article></div></section>`;
}
function render() {
  const shared = parseSharedRequest();
  const stories = location.hash === '#stories';
  const app = ['#app', '#profile'].includes(location.hash);
  if (location.hash === '#profile') view = 'profile';
  else if (view === 'profile') view = 'community';
  document.title = stories ? 'Community stories & perspectives — F2F' : shared ? 'A request from your circle — F2F' : app ? (view === 'profile' ? 'Your profile — F2F' : 'Your F2F — Loans & community') : 'F2F — Your people. Your way forward.';
  $('#main').innerHTML = stories ? storiesView() : shared ? sharedView(shared) : app ? (state.session ? appView() : '<section class="locked page-width"><img class="login-logo" src="./assets/f2f-logo.png" alt="F2F"><h1>Your community is waiting.</h1><p>A little support. A clear next step. Start with your community profile.</p><button class="button" data-action="login">Continue to F2F →</button></section>') : landing();
  if (app && state.session && ['community', 'service', 'mine'].includes(view)) updateBoard();
  document.querySelectorAll('header [data-action="login"]').forEach(button => { button.innerHTML = state.session ? 'My community ↗' : 'Sign in ↗'; });
  const target = !app && !shared && !stories && location.hash ? document.getElementById(location.hash.slice(1)) : null;
  if (target) target.scrollIntoView();
}
function login() {
  if (state.session) { location.hash = 'app'; return; }
  showDialog(`<img class="login-logo" src="./assets/f2f-logo.png" alt="F2F"><div class="eyebrow">YOUR PEOPLE. YOUR NEXT STEP.</div><h2 id="dialog-title">A little structure.<br>A lot of heart.</h2><p>A place to ask for a hand, offer one back, and make the next step feel a little clearer.</p><p class="fine-print">Preview access — no account or password required. Preferences stay in this browser.</p><button class="button wide" data-action="enter">Continue as Anonymous member #108 ↗</button>`);
}
function newPost(kind, audience = 'direct') {
  const offer = kind === 'offer';
  showDialog(`<div class="eyebrow">${offer ? 'TURN GOOD INTENTIONS INTO A CLEAR OFFER' : 'A CLEAR ASK IS A GOOD START'}</div><h2 id="dialog-title">${offer ? 'How could you help?' : 'Who would you like to ask?'}</h2><p>${offer ? 'Set out a clear offer: an interest-free loan, or a gift toward an existing F2F payment.' : 'Start with people you know, or bring a clear request to the wider community.'}</p><form id="post-form" data-kind="${kind}">
    ${offer ? '<input type="hidden" name="audience" value="community">' : `<fieldset class="audience-options"><legend>Choose your path</legend><label><input type="radio" name="audience" value="direct" ${audience === 'direct' ? 'checked' : ''}><span><strong>People I know</strong><small>Share a link with your circle.</small></span></label><label><input type="radio" name="audience" value="community" ${audience === 'community' ? 'checked' : ''}><span><strong>The community</strong><small>Reach beyond your own circle.</small></span></label></fieldset>`}
    <label>${offer ? 'What would you like to offer?' : 'What kind of help?'}<select name="type"><option value="${offer ? 'offer' : 'loan'}">Interest-free ${offer ? 'loan offer' : 'loan'} — principal repayable</option><option value="${offer ? 'payment-offer' : 'payment'}">${offer ? 'Offer F2F payment help' : 'Help with an existing F2F payment'} — a gift</option></select></label>
    <label id="purpose-label">What is it for?<select name="purpose">${Object.entries(purposes).map(([key, item]) => `<option value="${key}">${item.label}</option>`).join('')}</select></label>
    ${offer ? `<label>Who is this offer focused on?<select name="targetGroup">${Object.entries(supportGroups).map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}</select></label><p class="fine-print">A support preference, not verified eligibility or a promise to lend.</p>` : '<input type="hidden" name="targetGroup" value="everyone">'}
    <label>Community affiliation (optional)<select name="claim"><option value="none">No affiliation claim</option><option value="military">Military community · Review preview</option><option value="responders">First responders · Review preview</option></select></label><div id="identity-review"></div><p class="fine-print">Do not enter real service or identity details. Profile claims, reviews, and support focus are local only and never included in shared links.</p>
    <label id="loan-label" hidden>Which existing loan payment?<select name="loanId">${loans.map(loan => `<option value="${loan.id}">${loan.id} · ${loan.name} · ${money(paymentStatus(loan).remaining)} left</option>`).join('')}</select></label><div id="post-loan-preview"></div>
    <div class="form-row"><label id="amount-label">Amount (USD)<input name="amount" type="number" min="25" max="5000" step="1" value="500" required></label><label id="months-label">Repayment months<select name="months"><option value="3">3 months</option><option value="6" selected>6 months</option><option value="12">12 months</option></select></label></div>
    <details class="local-note"><summary>Add a title or a little context (optional)</summary><label>Title<input name="title" maxlength="70" placeholder="A clear, short title. Kept out of shared links."></label><label>Your story<textarea name="story" maxlength="350" rows="2" placeholder="Invented details only. Do not enter personal or financial information."></textarea></label></details>
    <div class="modal-callout" id="terms-preview"></div><button class="button wide" id="post-submit" type="submit"></button></form>`);
  updateTerms();
  updateIdentityPanel();
}
function updateIdentityPanel() {
  const form = $('#post-form');
  if (form) $('#identity-review').innerHTML = identityPanel(new FormData(form).get('claim'));
}
function updateTerms() {
  const form = $('#post-form');
  if (!form) return;
  const values = new FormData(form);
  const type = values.get('type');
  const payment = type === 'payment';
  const repayable = ['loan', 'offer'].includes(type);
  $('#months-label').hidden = !repayable;
  form.elements.months.disabled = !repayable;
  $('#loan-label').hidden = !payment;
  $('#amount-label').hidden = payment;
  form.elements.amount.disabled = payment;
  const loan = getLoan(values.get('loanId'));
  $('#post-loan-preview').innerHTML = payment ? loanSnapshot(loan) : '';
  const amount = Number(values.get('amount'));
  const months = Number(form.elements.months.value);
  $('#terms-preview').textContent = repayable ? `0% interest · ${money(amount || 0)} principal over ${months} months (about ${money((amount || 0) / months)}/month; final payment adjusted). No fees.` : payment ? `A gift toward ${loan.id}. ${money(paymentStatus(loan).remaining)} remains on the existing installment; no new debt or repayment to the helper.` : 'Offer non-repayable help toward an existing F2F installment. A responder chooses the loan payment.';
  $('#post-submit').textContent = isOffer({ type }) ? 'Post your offer ↗' : values.get('audience') === 'direct' ? 'Create your shareable request ↗' : 'Post your request ↗';
  const claim = values.get('claim');
  $('#post-submit').disabled = serviceGroups.includes(claim) && state.demoIdentities[claim] !== 'simulated';
}
function detail(id) {
  const card = findCard(id);
  if (!card) { notify('This demo request is unavailable. Open it again from the board or a valid shared link.'); return; }
  const available = Math.max(0, card.amount - (state.contributions[card.id] || 0));
  closeDialog();
  showDialog(`<div class="eyebrow">${labelFor(card)}</div><h2 id="dialog-title">${escapeHtml(card.title)}</h2><p class="detail-member">${memberLabel(card)} · Name hidden</p><div class="story-jumps"><button class="button secondary small" data-action="story-next">${isOffer(card) ? 'Respond to this offer' : 'Ways to help'} ↓</button><button class="text-button" data-action="chat" data-id="${escapeHtml(card.id)}">Start a conversation ↗</button></div>${communityTags(card)}${fullStoryHtml(card)}<div id="story-actions" tabindex="-1">${card.type === 'payment' ? loanSnapshot(getLoan(card.loanId)) : `<div class="detail-amount">${money(isOffer(card) ? available : card.amount - fundedAmount(card))}<span>${isOffer(card) ? 'available in this offer' : 'still needed'}</span></div>`}${termsHtml(card)}
    ${card.type === 'offer' ? `<form id="offer-interest-form" data-id="${escapeHtml(card.id)}"><button class="button wide" type="submit">Respond to this offer ↗</button></form>` : card.type === 'payment-offer' ? `<form id="payment-offer-form" data-id="${escapeHtml(card.id)}"><label>Choose a loan payment<select name="loanId">${loans.map(loan => `<option value="${loan.id}">${loan.id} · ${loan.name} · ${money(paymentStatus(loan).remaining)} left</option>`).join('')}</select></label><div id="offer-loan-preview"></div><label>Contribution (USD)<input name="amount" type="number" min="1" max="${available}" step="1" value="${Math.min(25, available)}" required></label><p class="fine-print">Limited by the offer balance and selected installment’s remaining amount.</p><button class="button wide" type="submit" ${available === 0 ? 'disabled' : ''}>Apply payment help ↗</button></form>` : supportForm(card)}
    ${!isOffer(card) ? `<button class="text-button modal-share" data-action="share" data-id="${escapeHtml(card.id)}">Preview sharing options ↗</button>` : ''}</div><section class="discussion" id="discussion">${discussionHtml(card)}</section>`);
  updateOfferPreview();
}
function updateOfferPreview() {
  const form = $('#payment-offer-form');
  if (!form) return;
  const loan = getLoan(new FormData(form).get('loanId'));
  $('#offer-loan-preview').innerHTML = loanSnapshot(loan);
  const card = findCard(form.dataset.id);
  form.elements.amount.max = Math.min(card.amount - (state.contributions[card.id] || 0), paymentStatus(loan).remaining);
}
function previewShare(id, confirmed = false) {
  const card = findCard(id);
  if (!card || isOffer(card)) { notify('Only a valid demo request can be shared. Open a request from the board.'); return; }
  if (!confirmed) { requestConfirmation('Share a sample request?', 'You will share a fictional request, not a live fundraiser or loan. The link can be forwarded and opens an independent preview; it does not connect recipients to a real member. Sharing opens your chosen app, where you decide whether to send.', () => previewShare(id, true)); return; }
  sharingCard = card;
  const url = shareUrl(card);
  const snapshot = parseSharedRequest(new URL(url).hash);
  const text = `A sample F2F ${card.type === 'loan' ? 'interest-free loan request' : 'loan payment-help request'}. Product preview only; no real money or commitments. ${url}`;
  const smsPrefix = /iPad|iPhone|iPod/.test(navigator.userAgent || '') ? 'sms:&body=' : 'sms:?body=';
  closeDialog();
  showDialog(`<div class="eyebrow">YOU CHOOSE WHERE IT GOES</div><h2 id="dialog-title">A clear ask.<br>Your own circle.</h2><p>Preview exactly what a recipient can open, then choose a sharing method. F2F does not access friends or contacts, or send messages for you.</p><div class="share-preview"><span class="eyebrow">WHAT YOUR CIRCLE WILL SEE</span><h3>${escapeHtml(snapshot.title)}</h3><p>${escapeHtml(snapshot.story)}</p><strong>${card.type === 'loan' ? `${money(card.amount)} · 0% interest · ${card.months} months · repayable` : `${card.loanId} · ${money(getLoan(card.loanId).due)} installment · non-repayable help`}</strong></div><div class="modal-callout"><strong>Forwardable, not private or authenticated.</strong><p>The link contains a request code and preset details only. Local titles, notes, profile choices, and conversations stay out. Recipients open an independent preview; activity does not sync.</p></div><label>Request link<input id="share-link" value="${escapeHtml(url)}" readonly></label><div class="share-actions"><a class="button secondary" href="mailto:?subject=${encodeURIComponent('A sample F2F request')}&body=${encodeURIComponent(text)}">Email ↗</a><a class="button secondary" href="${smsPrefix}${encodeURIComponent(text)}">SMS ↗</a><a class="button secondary" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noopener noreferrer">Facebook ↗</a><button class="button secondary" data-action="native-share" ${typeof navigator.share === 'function' ? '' : 'hidden'}>Device share ↗</button><button class="button" data-action="copy-link">Copy link</button></div><p id="share-feedback" role="status" class="fine-print">External sharing opens your chosen app. You review and send there.</p>`);
}
async function copyLink() {
  try { await navigator.clipboard.writeText($('#share-link').value); $('#share-feedback').textContent = 'Request link copied. Anyone you send it to can forward it.'; }
  catch { $('#share-link').focus(); $('#share-link').select(); $('#share-feedback').textContent = 'Automatic copying is unavailable. The link is selected; copy it manually.'; }
}
async function deviceShare() {
  if (!sharingCard || typeof navigator.share !== 'function') { notify('Device sharing is unavailable. Use the other sharing options or copy the link.'); return; }
  try { await navigator.share({ title: 'A sample F2F request', text: 'A sample F2F request. Product preview only; no real money or commitments.', url: shareUrl(sharingCard) }); }
  catch (error) { if (error.name !== 'AbortError') notify('Device sharing did not open. Use email, SMS, Facebook, or copy the link.'); }
}
function record(title, amount, kind = 'support') { state.activity.unshift({ title, amount, kind, date: new Date().toLocaleDateString() }); }
function finishSupport() {
  let saved;
  if (parseSharedRequest()) { saved = persist(); closeDialog(); render(); }
  else saved = enter(location.hash === '#profile' ? 'profile' : 'app');
  if (saved) notify('Added to your preview. No money moved or commitments were created.');
}
function resetFilters() { filter = 'all'; search = ''; categoryFilter = 'all'; groupFilter = 'all'; supportFilter = 'all'; }
document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'cancel-action') cancelConfirmation();
  if (action === 'confirm-action') { const commit = pendingConfirmation; cancelConfirmation(); if (commit) commit(); }
  if (action === 'preview-info') showDialog('<span class="eyebrow">ABOUT THIS PREVIEW</span><h2 id="dialog-title">Explore the idea. Nothing moves.</h2><p>F2F is a community-lending product concept, not a bank or lender. People, listings, comments, replies, and balances are fictional. There is no real authentication, identity verification, lending, money movement, or message delivery.</p><p>Activity is stored unencrypted in this browser and does not sync. Use invented text only; do not enter personal, contact, service, health, or financial details. Anonymous labels are not a real anonymity or security guarantee.</p><p>Shared links are forwardable public snapshots without profile data or conversations. External sharing apps may send the link only when you choose to send it there.</p>');
  if (action === 'close') closeDialog();
  if (action === 'story-next') { $('#story-actions').focus(); $('#story-actions').scrollIntoView({ behavior: 'instant', block: 'start' }); }
  if (action === 'login') login();
  if (action === 'enter') enter(location.hash === '#profile' ? 'profile' : 'app');
  if (action === 'edit-profile') { $('#profile-form').scrollIntoView({ behavior: 'instant', block: 'start' }); $('#profile-alias').focus(); }
  if (action === 'repay') repaymentDialog();
  if (action === 'browse' || action === 'discover') {
    resetFilters();
    view = serviceGroups.includes(button.dataset.group) ? 'service' : 'community';
    if (Object.hasOwn(purposes, button.dataset.category)) categoryFilter = button.dataset.category;
    if (Object.hasOwn(supportGroups, button.dataset.group)) groupFilter = button.dataset.group;
    enter();
  }
  if (action === 'request' || action === 'offer') newPost(action, button.dataset.audience);
  if (action === 'detail') detail(button.dataset.id);
  if (action === 'help-payment') detail(seed.find(card => card.loanId === button.dataset.loan)?.id || `ledger-${button.dataset.loan}`);
  if (action === 'share') previewShare(button.dataset.id);
  if (action === 'chat') conversationDialog(button.dataset.id);
  if (action === 'request-chat' || action === 'accept-chat') {
    const id = button.dataset.id;
    if (!findCard(id)) { notify('Open a valid demo post before trying a conversation.'); return; }
    requestConfirmation(action === 'request-chat' ? 'Request a conversation?' : 'Preview an accepted conversation?', action === 'request-chat' ? 'No request will be sent to another person. This adds a conversation request only to your local preview.' : 'No other member has accepted or responded. This step opens a sample conversation with clearly labeled sample replies.', () => {
      if (action === 'request-chat' && !state.chats[id]) state.chats[id] = { stage: 'requested', messages: [] };
      else if (action === 'accept-chat' && state.chats[id]?.stage === 'requested') state.chats[id].stage = 'open';
      else { notify('This conversation has already changed. Reopen it from the post.'); return; }
      persist();
      conversationDialog(id);
    });
  }
  if (action === 'start-identity' || action === 'complete-identity') {
    const group = button.dataset.group;
    if (!serviceGroups.includes(group)) { notify('Choose a supported fictional group.'); return; }
    if (action === 'complete-identity' && (state.demoIdentities[group] !== 'pending' || !$('#identity-consent')?.checked)) { notify('Acknowledge that this is a fictional persona before completing the simulated review.'); return; }
    state.demoIdentities[group] = action === 'start-identity' ? 'pending' : 'simulated';
    persist();
    updateIdentityPanel();
    updateTerms();
  }
  if (action === 'copy-link') void copyLink();
  if (action === 'native-share') void deviceShare();
  if (action === 'view') {
    view = button.dataset.view;
    resetFilters();
    const target = view === 'profile' ? '#profile' : '#app';
    if (location.hash !== target) location.hash = target;
    else render();
  }
  if (action === 'filter') { filter = button.dataset.filter; render(); }
  if (action === 'clear-filters') { resetFilters(); render(); }
  if (action === 'logout') { state.session = false; persist(); location.hash = 'home'; }
  if (action === 'reset') showDialog('<h2 id="dialog-title">Start fresh?</h2><p>This resets local requests, offers, payment help, comments, chats, fictional review statuses, and activity. Shared links remain reusable snapshots, not live records.</p><button class="button wide" data-action="confirm-reset">Clear this browser</button>');
  if (action === 'confirm-reset') { state = { ...freshState(), session: true }; const saved = persist(); view = 'community'; resetFilters(); closeDialog(); render(); if (saved) notify('Your preview has been reset. No real records were affected.'); }
});
document.addEventListener('input', event => {
  if (event.target.id === 'search') { search = event.target.value; updateBoard(); }
  if (event.target.closest('#post-form') && event.target.name === 'amount') updateTerms();
  if (event.target.closest('#repayment-form') && event.target.name === 'amount') $('#repayment-allocation').innerHTML = allocationHtml(Number(event.target.value));
});
document.addEventListener('change', event => {
  if (['category-filter', 'group-filter', 'support-filter'].includes(event.target.id)) {
    if (event.target.id === 'category-filter') categoryFilter = event.target.value;
    if (event.target.id === 'group-filter') groupFilter = event.target.value;
    if (event.target.id === 'support-filter') supportFilter = event.target.value;
    updateBoard();
  }
  if (event.target.closest('#post-form') && ['type', 'audience', 'months', 'loanId', 'claim'].includes(event.target.name)) {
    updateTerms();
    if (event.target.name === 'claim') updateIdentityPanel();
  }
  if (event.target.closest('#payment-offer-form')) updateOfferPreview();
});
document.addEventListener('submit', event => {
  const form = event.target;
  if (!['repayment-form', 'profile-form', 'public-search', 'post-form', 'comment-form', 'chat-form', 'support-form', 'offer-interest-form', 'payment-offer-form'].includes(form.id)) return;
  event.preventDefault();
  if (!form.reportValidity()) return;
  const values = new FormData(form);
  if (form.id === 'public-search') { submitForm(form, values); return; }
  const confirmations = {
    'post-form': [values.get('audience') === 'direct' ? 'Create a shareable request?' : 'Post to the community?', 'Your request or offer will be saved only in this browser. It will not reach real members, create a loan agreement, or commit money. Any shared link is a forwardable sample request, not a live fundraiser.'],
    'support-form': ['Review your contribution', `${money(Number(values.get('amount')))} will be added to the sample request in this browser only. No money will move, no real loan or payment will be created, and no member will be notified.`],
    'payment-offer-form': ['Review payment help', `${money(Number(values.get('amount')))} will be applied to the selected fictional installment in this browser only. No actual payment, transfer, or commitment will occur.`],
    'offer-interest-form': ['Respond to this offer?', 'This records interest only in your local preview. It will not contact a lender or member, reserve funds, or create an agreement.'],
    'comment-form': ['Post this comment?', 'This models a public comment, but it will be saved only in this browser. Nothing will be published or delivered. Use invented text without personal or sensitive details.'],
    'chat-form': ['Send this message?', 'This message will be saved only in your local preview. It will not be sent to a person. Any reply is preset sample text, not a real member or AI service. Use invented text only.'],
    'profile-form': ['Save your profile preferences?', 'Only preset choices for this sample profile will be saved in this browser. No real account or public profile will be created or updated.'],
    'repayment-form': ['Preview this borrower repayment?', `${money(Number(values.get('amount')))} will reduce your sample loan and show an illustrative contributor allocation. No funds are escrowed, held, charged, or transferred. Zelle, PayPal, Venmo, and Cash App are not connected or endorsed. No bank details are collected.`]
  };
  const [title, description] = confirmations[form.id];
  requestConfirmation(title, description, () => submitForm(form, values));
});
function submitForm(form, values) {
  if (form.id === 'repayment-form') {
    const amount = Number(values.get('amount'));
    const method = values.get('method');
    const loan = getLoan('F2F-1080');
    const allocations = allocateRepayment(amount);
    if (!allocations || !paymentMethods.includes(method) || amount > paymentStatus(loan).remaining || allocations.reduce((sum, item) => sum + item.cents, 0) !== amount * 100) { notify('Choose an available method and a whole-dollar payment within the remaining installment.'); return; }
    state.repayments[loan.id] = (state.repayments[loan.id] || 0) + amount;
    state.lastRepayment = { loanId: loan.id, amount, method, at: new Date().toLocaleString() };
    record(`Repayment explored · ${loan.id}`, amount, 'repayment');
    const saved = persist();
    closeDialog();
    render();
    showDialog(`<span class="eyebrow">PAYMENT WALKTHROUGH</span><h2 id="dialog-title">Your payment preview.</h2><p>${money(amount)} applied to ${loan.id} in this browser. No money was paid, held, or transferred.</p>${allocationHtml(amount)}<p class="fine-print">${escapeHtml(method)} was a selection only, not a connected payment. ${saved ? 'This preview is saved in this browser.' : 'Storage is unavailable; this lasts only for this visit.'}</p>`);
    return;
  }
  if (form.id === 'profile-form') {
    const profile = { alias: values.get('alias'), color: values.get('color'), intent: values.get('intent'), bio: values.get('bio'), focus: values.get('focus'), interests: values.getAll('interests') };
    if (!validProfile(profile)) { notify('Choose one of the available profile options. No personal details can be saved here.'); return; }
    state.profile = profile;
    const saved = persist();
    render();
    $('#profile-status').textContent = saved ? 'Preferences saved in this browser. Nothing was published or shared.' : 'Storage unavailable: profile changes last only for this visit. Nothing was published.';
    $('#profile-alias').focus();
    if (saved) notify('Your profile preferences are saved.');
    return;
  }
  if (form.id === 'public-search') { resetFilters(); view = 'community'; search = String(values.get('query') || '').trim().slice(0, 80); enter(); return; }
  if (form.id === 'post-form') {
    const type = values.get('type');
    const purpose = values.get('purpose');
    if (!Object.hasOwn(purposes, purpose)) { notify('Choose one of the preset demo purposes.'); return; }
    const loan = getLoan(values.get('loanId'));
    const shareCode = crypto.randomUUID();
    const payment = type === 'payment';
    const claim = values.get('claim');
    if (serviceGroups.includes(claim) && state.demoIdentities[claim] !== 'simulated') { notify('Complete the fictional review step first. No actual identity or eligibility can be verified here.'); return; }
    const card = { id: `request-${shareCode}`, shareCode, type, purpose, claim, identityStatus: claim === 'none' ? undefined : 'simulated', targetGroup: isOffer({ type }) ? values.get('targetGroup') : 'everyone', audience: isOffer({ type }) ? 'community' : values.get('audience'), amount: payment && loan ? loan.due : Number(values.get('amount')), months: ['loan', 'offer'].includes(type) ? Number(values.get('months')) : 0, loanId: payment ? loan?.id : undefined, title: String(values.get('title') || '').trim() || (payment ? `Help ${loan?.name} with an F2F payment.` : type === 'offer' ? 'An interest-free boost for a neighbor.' : type === 'payment-offer' ? 'I can help with an F2F payment.' : purposes[purpose].title), story: String(values.get('story') || '').trim() || (payment ? 'A gift toward a specific existing F2F installment.' : type === 'offer' ? 'An interest-free loan offer. Principal is repayable.' : type === 'payment-offer' ? 'An offer of non-repayable help toward an existing F2F loan payment.' : purposes[purpose].story), funded: 0, color: 'sky' };
    if (!validPost(card) || (payment && paymentStatus(loan).remaining <= 0)) { notify('Check the request details and choose an installment that still needs help. Amounts must be whole dollars from $25 to $5,000.'); return; }
    state.requests.unshift(card);
    view = card.audience === 'direct' ? 'mine' : 'community';
    resetFilters();
    const saved = enter();
    if (card.audience === 'direct') {
      previewShare(card.id, true);
      if (!saved) $('#share-feedback').textContent = 'Device storage is unavailable, so your local request lasts only for this visit. The link still opens an independent fictional copy.';
    } else if (saved) notify('Saved to your preview community. Nothing was published to a live board.');
    return;
  }
  const card = findCard(form.dataset.id);
  if (!card) { notify('This demo request is unavailable. Open it again from the board or a valid shared link.'); return; }
  if (form.id === 'comment-form' || form.id === 'chat-form') {
    const message = { body: String(values.get('body') || '').trim(), at: new Date().toLocaleString() };
    if (!validMessage(message)) { notify('Use 1–280 characters of invented text. No names or sensitive details.'); return; }
    if (form.id === 'comment-form') {
      (state.comments[card.id] ||= []).push(message);
      const saved = persist();
      render();
      $('#discussion').innerHTML = discussionHtml(card, saved ? 'Comment saved to your preview. Not published or delivered.' : 'Storage unavailable: this comment lasts only for this visit. Not published or delivered.');
    } else {
      const chat = state.chats[card.id];
      if (chat?.stage !== 'open') { notify('Request a conversation and simulate acceptance before adding messages.'); return; }
      chat.messages.push({ ...message, from: 'you' }, { body: 'It helps to talk through the schedule and clear terms before deciding. What would make the repayment plan work for you?', at: message.at, from: 'demo' });
      persist();
      conversationDialog(card.id);
      $('#chat-body').focus();
    }
    return;
  }
  if (form.id === 'offer-interest-form' && card.type === 'offer') {
    record(`Responded to loan offer from ${memberLabel(card)}`, 0);
    finishSupport();
    return;
  }
  const amount = Number(values.get('amount'));
  const loan = form.id === 'payment-offer-form' ? getLoan(values.get('loanId')) : card.type === 'payment' ? getLoan(card.loanId) : null;
  const remaining = loan ? paymentStatus(loan).remaining : card.amount - fundedAmount(card);
  const offerRemaining = card.type === 'payment-offer' ? card.amount - (state.contributions[card.id] || 0) : Infinity;
  if (!Number.isInteger(amount) || amount < 1 || amount > remaining || amount > offerRemaining || (form.id === 'payment-offer-form' && (!loan || card.type !== 'payment-offer'))) { notify('Choose a whole-dollar amount within the remaining fictional need and any offer limit.'); return; }
  if (loan) {
    state.payments[loan.id] = (state.payments[loan.id] || 0) + amount;
    if (card.type === 'payment-offer') state.contributions[card.id] = (state.contributions[card.id] || 0) + amount;
    record(`Payment help explored · ${loan.name} · ${loan.id}`, amount);
  } else {
    if (card.type !== 'loan') { notify('This offer cannot be funded as a request. Use its response option.'); return; }
    state.contributions[card.id] = (state.contributions[card.id] || 0) + amount;
    record(`Loan support explored · ${card.title}`, amount);
  }
  finishSupport();
}
$('#confirmation').addEventListener('cancel', event => { event.preventDefault(); cancelConfirmation(); });
window.addEventListener('hashchange', () => { cancelConfirmation(); render(); if (['#app', '#profile', '#home', '#stories'].includes(location.hash) || parseSharedRequest()) window.scrollTo({ top: 0, behavior: 'instant' }); });
function connectionStatus() { $('#connection').textContent = navigator.onLine ? 'Saved in this browser · Shared requests do not sync' : 'You’re offline · Your saved preview is available'; }
window.addEventListener('online', connectionStatus);
window.addEventListener('offline', connectionStatus);
window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPrompt = event; $('#install').hidden = false; });
$('#install').addEventListener('click', async () => { if (installPrompt) { await installPrompt.prompt(); installPrompt = null; $('#install').hidden = true; } });
window.addEventListener('appinstalled', () => { installPrompt = null; $('#install').hidden = true; });
if ('serviceWorker' in navigator && ['https:', 'http:'].includes(location.protocol)) navigator.serviceWorker.register('./sw.js').catch(() => notify('Offline setup failed. F2F still works online; reload to retry.'));
render();
connectionStatus();
if (storageWarning) notify(storageWarning);
