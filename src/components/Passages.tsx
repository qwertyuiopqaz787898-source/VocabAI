import { useState, useEffect, useRef } from 'react';
import { collection, addDoc, query, orderBy, limit, onSnapshot, serverTimestamp, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useFlashcards } from '../hooks/useFlashcards';
import { useAuth } from '../hooks/useAuth';
import { usePassageProgress } from '../hooks/usePassageProgress';
import { signInWithGoogle } from '../firebase';
import { getWordDetails, generateTTS, getWordContexts, getQuestionExplanation } from '../services/ai';
import { motion, AnimatePresence } from 'motion/react';
import { Clock, BookOpen, CheckCircle2, ChevronRight, PlayCircle, Loader2, PlusCircle, X, Volume2, LogIn, Trophy, Check, Star, Trash2, HelpCircle, Globe, Sparkles, BrainCircuit, ArrowRight } from 'lucide-react';
import { sounds } from '../utils/sounds';
import WordLab from './WordLab';

// Real Passages Data from PDF
export const PASSAGES = [
  {
    id: 1,
    title: 'Modern Psychology & Role Models',
    text: `We have learnt from modern psychology that nobody wants to be told what to do by someone else. We resist when someone tries to make us do something. Yet, we persist in trying to change others. If we want others to change their ways, telling them to do so will have little effect unless we are living examples of that behavior.
A team of researchers went to Africa to study the behavior of elephants. They came across a herd of elephants running wild, and destroying their environment. They discovered that these were all teenage male elephants. They had no adult role models to learn from. The researchers arranged to have some adult elephants brought in. In the beginning, there was no change and the teen elephants continued to run wild and fight with each other. However, after a few days the teen elephants began to settle down. Over time, they became well behaved and their wild actions subsided. On their own, the teen elephants had no role models and did not know how to behave. Once adults were introduced into their group, the teens had role models and began to be disciplined. In the same way, parents teach children through loving discipline and by setting an example. Children do not believe in words alone but in what they see parents do. They copy their good and bad habits because that is their example. That is the only way to bring about change. If we want to see positive change in others and in our family, neighborhood, community, society, or country, then we need to set a good example.`,
    questions: [
      {
        id: 1,
        question: 'The best title for the passage could be ...',
        options: ['How elephants live.', 'Be the change you want to see in others.', 'How to copy others\' actions.', 'The value of helping others.'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'According to the passage, people don\'t like to be told ...',
        options: ['how one should behave', 'how to help elephants', 'how to talk', 'to argue'],
        correctAnswer: 0
      },
      {
        id: 3,
        question: 'The most important benefit of having a good role model for the teens is ....',
        options: ['It helps them to be disciplined', 'To be successful student', 'To earn respect', 'To secure good position in school and colleges.'],
        correctAnswer: 0
      },
      {
        id: 4,
        question: 'The team observed that the reason of strange behaviour of the Male elephant is that they ...',
        options: ['always want to have fun', 'were free to behave', 'lived in the jungle', 'lacked a role model.'],
        correctAnswer: 3
      },
      {
        id: 5,
        question: 'Teens follow their role model because ...',
        options: ['Teens have lots of free time', 'Modelling is a good career', 'They copy the habits of their model', 'Teens want to be famous'],
        correctAnswer: 2
      },
      {
        id: 6,
        question: 'Good role models lead by examples because ...',
        options: ['No one understands examples', 'They want to avoid punishment.', 'We all love to see action movies', 'Teens understand examples easily.'],
        correctAnswer: 3
      },
      {
        id: 7,
        question: 'The underlined word "subsided" is closet in meaning to ...',
        options: ['improve', 'decrease', 'develop', 'repair'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'We infer from the passage that teens ...',
        options: ['copy good habits only.', 'copy both good and bad habits.', 'copy bad habits only.', 'can behave well without role models.'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 2,
    title: 'Digital Diet & Technology',
    text: `Technology is an important part of people's lives, but the time spent with digital devices needs to be balanced with other activities. A digital diet would help people limit screen time and reverse some bad habits from too much digital use. This balance could mean more time outside, more sleep, and longer attention spans. A digital diet would be worth the effort.
Young people depend on technology for almost everything, but too much technology can be bad. Everyone who uses digital devices needs to restrict the hours they spend with screens by spending more time outside or reading a book before they go to bed. Even though computers are still needed for homework, people would benefit from less screen time.
Most people rely on technology to communicate with others through text and email, but too much time looking at a screen creates bad habits. Instead, everyone should try to go outside during their free time so that they can get better grades in school and develop their creativity. Although a digital diet would be hard at first, it would help people in the end.
Although electronic devices can help people, they can also be bad for people's health. Digital overload should be replaced with a digital diet. Most people know that a food diet helps people get rid of poor eating habits, and the same is true with a digital diet. Going on a digital diet would prevent people from developing poor habits with their digital devices.`,
    questions: [
      {
        id: 1,
        question: 'The best title for this passage could be ...',
        options: ['New technology', 'Electronic devices', 'The internet', 'A digital diet'],
        correctAnswer: 3
      },
      {
        id: 2,
        question: 'The writer advises us to ...',
        options: ['sleep early', 'spend time outside', 'balance our times online', 'avoid looking at the screen'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'Which of the following is a useful activity?',
        options: ['Reading a book', 'Surfing webpages', 'Writing a comment on a post', 'Chatting with friends'],
        correctAnswer: 0
      },
      {
        id: 4,
        question: 'Which of the following is a form of modern means of communication?',
        options: ['letters', 'e-mails', 'faxes', 'telegrams'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'We infer that the writer is ...',
        options: ['against using technology', 'for using technology', 'with using technology with limits', 'defending using technology'],
        correctAnswer: 2
      },
      {
        id: 6,
        question: 'According to the passage, ... of something isn\'t good for us.',
        options: ['Little enough', 'a bit little', 'the majority', 'too much'],
        correctAnswer: 3
      },
      {
        id: 7,
        question: 'Restricting the hours we spend with screens is hard at first for ...',
        options: ['fear of missing anything important', 'getting addicted to it.', 'not having enough time to do everything', 'preventing people from developing bad habits.'],
        correctAnswer: 3
      },
      {
        id: 8,
        question: 'Which one summarizes the passage?',
        options: ['A digital diet stops us wasting out times online.', 'Parents must limit their children\'s use for digital devices.', 'A digital diet develops creativity.', 'We shouldn\'t depend on technology all the time.'],
        correctAnswer: 3
      }
    ]
  },
  {
    id: 3,
    title: 'Negative Emotions & Heart Disease',
    text: `It's normal to feel a bit blue from time to time. However, studies show that negative emotions can harm the body. When you see red, your blood pressure is raised and you can suffer from headaches, sleep problems and digestive problems. However, what about positive feelings and attitudes? Until recently, scientists had not investigated whether there is a link between positive feelings and good health. Then, in a study that had followed more than 6,000 men and women aged 25 to 74 for 20 years, researchers found that positivity reduced the risk of heart disease.
Other factors influencing health included a supportive network of family and friends, and an optimistic outlook on life. The research showed that children who were more able to stay focused on a task, and who had a more positive attitude to life at age seven, were usually in better health 30 years later. The study has been controversial. Some health professionals believe that bad lifestyle choices, such as smoking or lack of exercise, are the reason for heart disease and other illnesses. The researchers, while agreeing, raise the question: why are people making bad lifestyle decisions? Do more optimistic people make better and healthier lifestyle choices?
The researchers appreciate that not everyone's personal circumstances and environment make it possible to live without worry. However, they believe that if we teach children to develop positive thinking, and to 'bounce back' after a setback, these qualities will improve their overall health in the future.`,
    questions: [
      {
        id: 1,
        question: 'Which of the following causes heart diseases?',
        options: ['eating habits', 'personal circumstances', 'negative emotions', 'lack of exercise'],
        correctAnswer: 2
      },
      {
        id: 2,
        question: 'What does the underlined colour idiom "feel a bit blue" mean?',
        options: ['feeling ill', 'suffering negative emotions', 'having a blue face', 'having blood pressure'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'The underlined pronoun "they" in the last paragraph refers to ...',
        options: ['personal circumstances', 'The researchers', 'lifestyle choices', 'environments'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: '... is a side effect of negative emotions.',
        options: ['Setback', 'Indigestion', 'Smoking', 'Lack of exercise'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'Which one is a quality that will improve children\'s health?',
        options: ['bouncing back', 'supporting family and friends', 'focusing on a task', 'developing a setback'],
        correctAnswer: 0
      },
      {
        id: 6,
        question: 'The best title of the passage is ...',
        options: ['Feeling a bit blue', 'Avoiding heart diseases', 'Work-life balance', 'Improving our health'],
        correctAnswer: 3
      },
      {
        id: 7,
        question: 'The main idea of the passage is ...',
        options: ['the causes of heart diseases', 'How to bring up children.', 'a supportive network of family and friends', 'the importance of keeping good health'],
        correctAnswer: 3
      },
      {
        id: 8,
        question: 'Which of the following is incorrect according to the passage?',
        options: ['optimistic people make bad decisions', 'positive thinking improves one\'s overall health', 'positivity reduced the risk of heart disease.', 'Smoking is a reason for heart diseases'],
        correctAnswer: 0
      }
    ]
  },
  {
    id: 4,
    title: 'Taking a trip to the moon',
    text: `Taking a trip to the moon was one of the strangest experiences I'd ever had. It started when Miss Heba, our science teacher, was showing a video about the solar system. Halfway through the video, I noticed a sparkling metal disc on the floor. I found myself picking it up.
On touching the metal disk, a strange thing happened. I wasn't in the classroom. I was hovering in the air. I could see the whole town. I was a little nervous, but also pretty excited. I remembered the metal disk. I looked closely at the disk. On it were the words: "Floating through the air, like a balloon, your travels will not stop, until you reach the moon." Suddenly, I was standing on the moon. It was amazing! It looked different than Earth. No trees, water, wind, or houses.
For each step I took I would bounce way up into the air. Every step I took left a huge footprint in the dust. I had to be careful not to jump into a crater. I was bounding over to something in the distance that looked very out of place. When I got there, I realized it was a flag. On the flag were the words: "To go to Earth, close your eyes and think of what you've learned."
I decided to close my eyes and think of the weather and other characteristics of the moon. When I opened my eyes I was sitting in my classroom. Miss Heba was turning on the lights because the video was over. I sat there wondering about what happened. I opened my hand to look at the disk, but it was gone! Was it just a dream?`,
    questions: [
      {
        id: 1,
        question: 'What would be another title for the passage?',
        options: ['The Great Class Field Trip', 'The Magic Metal Disk', 'The Living Moon', 'The Solar System'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What is the setting at the beginning of the story?',
        options: ['the moon', 'outer space', 'a town', 'a classroom'],
        correctAnswer: 3
      },
      {
        id: 3,
        question: 'The underlined word "hovering" is closest in meaning to ...',
        options: ['floating', 'dreaming', 'jumping', 'swimming'],
        correctAnswer: 0
      },
      {
        id: 4,
        question: 'The trip to the moon started ... of the video.',
        options: ['at the end', 'in the middle', 'at the start', 'before the start'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'The writer does NOT know if the moon trip really happened as ...',
        options: ['He was sitting in a desk when the video ended.', 'He had difficulty remembering the order of events.', 'The metal disk was gone and he did not have any proof.', 'The solar system video is still being shown.'],
        correctAnswer: 2
      },
      {
        id: 6,
        question: 'Which event happens first in the story?',
        options: ['The writer is hovering above the town.', 'The writer is sitting at a desk.', 'The writer reads the words on the disk.', 'The writer picks up a sparkling metal disk.'],
        correctAnswer: 3
      },
      {
        id: 7,
        question: 'In which sentence does the word bound mean the same as in: "I was bounding over to something in the distance ..."?',
        options: ['The sticks were bound in a bundle.', 'My book was bound at the printers.', 'The rabbit will bound through the field.', 'There is bound to be a change of plans.'],
        correctAnswer: 2
      },
      {
        id: 8,
        question: 'Which of the following sentences is NOT correct?',
        options: ['There is no difference between life the Earth and the moon.', 'There are craters on the surface of the moon.', 'On returning from the trip, he found that the metal disc was gone.', 'On touching the metal disc, the writer\'s trip to the moon started.'],
        correctAnswer: 0
      }
    ]
  },
  {
    id: 5,
    title: 'How to spot a liar',
    text: `Psychologist Ekman made a study of how people act when they lie. They don't only want the hearer to believe what they are saying; but also to cover up what they are feeling such as guilt, fear, anger, pain, or even pleasure. By noticing the contradictions between their words and their behavior, Ekman found that he could catch them while lying.
Ekman concludes that there are four kinds of behavior that can give a lie away: the liar's words, voice, body, and face. He says that liars try to control their words and face, since that's what the listener will be observing. So, "lie catchers" should observe the speaker's voice and body signals, which he may forget to control.
A common problem for liars is keeping their story straight. It's known that one lie leads to another, and before the liar knows it, someone will realize their lying. A less common but more fatal giveaway is what's called a "slip of the tongue," in which the liar accidentally tells the truth. Frequent pauses may indicate that he's making up the story.
Liar's voice can also give him away. The voice is harder to control than words. When telling a lie, he may speak loudly or softly, speed up or slow down. This can be due to the emotion he's hiding. However, vocal changes like these aren't always signs of lying.
Somebody's behaviors can be controlled, but others can't. When telling a lie, a person may swallow, sweat, or breathe faster. Nervous gestures often increase when a person is under stress. The liar may use a gesture that contradicts his words, such as nodding "yes" while saying "no."`,
    questions: [
      {
        id: 1,
        question: 'The most suitable title for the passage could be ...',
        options: ['How to spot a liar.', 'How to react when somebody lies to you', 'How to overcome lying.', 'The value of body gestures.'],
        correctAnswer: 0
      },
      {
        id: 2,
        question: 'According to the 1st paragraph, Ekman could catch people lying seeing that ...',
        options: ['they were showing intense emotions', 'their behavior was unusual', 'what they said and did disagreed', 'they were hiding their real feelings'],
        correctAnswer: 2
      },
      {
        id: 3,
        question: 'According to the passage, body behaviours ...',
        options: ['are more obvious when people are nervous.', 'can hardly be checked', 'depend on a person\'s temperament', 'give away people\'s intentions'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'According to paragraph 4 when lying, people may try to ...',
        options: ['sound nice and kind', 'hide their frustration', 'speak faster than usual', 'look reliable to the speaker'],
        correctAnswer: 2
      },
      {
        id: 5,
        question: 'A "slip of the tongue" happens when the person tells the truth ...',
        options: ['against his or her will.', 'because he or she is tired.', 'because he or she is forced to.', 'so he or she won\'t be in trouble.'],
        correctAnswer: 0
      },
      {
        id: 6,
        question: '"A common problem for liars is keeping their story straight" means ...',
        options: ['Liars can\'t walk straight when they tell a lie.', 'Liars have problems in telling the exact same story.', 'Liars always keep a straight face when telling a lie.', 'Liars don\'t have problems explaining their own stories.'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'On suspecting of a liar, we should pay attention to these signs, EXCEPT ...',
        options: ['the speaker\'s voice.', 'the speaker\'s facial expressions.', 'the speaker\'s body signals.', 'the speaker\'s clothes.'],
        correctAnswer: 3
      },
      {
        id: 8,
        question: 'Which of the following is TRUE according to the passage?',
        options: ['Liars do their best to select the right words.', 'Liars are good at making their stories sound logical.', 'Liars take great pains to avoid a "slip of the tongue"', 'Liars pause frequently to remember the details of the past events.'],
        correctAnswer: 0
      }
    ]
  },
  {
    id: 6,
    title: 'Parents as Role Models',
    text: `Parents are the most important models for growing children; in fact the first influences on them. First, parents are usually the earliest human contact the child has in the world. In the eyes of the child, parents are by far the most powerful people. They influence the child through nurturing him and providing his needs. In a word, his survival almost solely depends on them. Undoubtedly then, the child looks up to these prime models for the development of his character. Perhaps this explains some of the traditional sayings which suggest that the child takes after the parents.
Take the expression, "a chip off the old block", for instance, which is often used to confirm the close similarity between the behavior of the child and his parents'. It stands to reason that the child naturally picks up his traits, whether good or bad, from his parents. Although the child's parents are his earliest and most important models, he is exposed to many other potent influences: siblings, television, school, celebrities, social media and so on. The walls of boys' rooms, for example, are often covered with the pictures of their idols. Your children emulate the behavior of everyone? It is known that they do not imitate all the people they know in equal degrees. It is therefore important to understand the variables that determine the extent to which the child takes up the behaviour displayed by his models.`,
    questions: [
      {
        id: 1,
        question: 'The main idea of the passage is ...',
        options: ['a chip off the old block.', 'How parents affect their children.', 'nature not nurture.', 'Children\'s idols.'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'We can infer that parents greatly affect the children\'s ...',
        options: ['behaviours', 'names', 'siblings', 'celebrities'],
        correctAnswer: 0
      },
      {
        id: 3,
        question: 'The underlined phrasal verb "Look up to" is close in meaning to ...',
        options: ['idol', 'respect', 'denounce', 'scorn'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'Children may look at ... as their role models.',
        options: ['school books', 'money', 'play hood', 'celebrities'],
        correctAnswer: 3
      },
      {
        id: 5,
        question: 'The prefix \'...\' makes the opposite of potent.',
        options: ['un', 'ir', 'im', 'il'],
        correctAnswer: 2
      },
      {
        id: 6,
        question: 'According to the passage, children imitate others\' behaviours in ... degrees.',
        options: ['equal', 'some', 'the same', 'identical'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'Which of the following summarizes the second paragraph?',
        options: ['Parents are children\'s role models.', 'children rebel to feel their characters.', 'Television has a devastating effect on children.', 'The walls of boys\' rooms are covered with their idols.'],
        correctAnswer: 3
      },
      {
        id: 8,
        question: 'The expression, "a chip off the old block" means ...',
        options: ['a child who looks up to celebrities.', 'Someone who is building a new block.', 'The different traits between a child and parents.', 'a child who is very similar in character to his/her parents.'],
        correctAnswer: 3
      }
    ]
  },
  {
    id: 7,
    title: 'Dreams',
    text: `Everyone dreams, but not everyone remembers their dreams. Some people dream in color, while others dream in black and white. Most dreams last for about 5 to 20 minutes. During a typical night's sleep, people have several dreams, which usually become longer as the night goes on.
Scientists have many theories about why we dream. Some believe that dreams help the brain to process information and emotions from the day. Others think that dreams are a way for the brain to clear out unnecessary information. Some psychologists believe that dreams can give us insight into our subconscious thoughts and feelings.
There are several common types of dreams. Many people have "falling" dreams, which can be a sign of insecurity or a lack of control in some area of their lives. "Flying" dreams, on the other hand, can represent a sense of freedom or a desire to escape from something. "Being chased" is another common dream, which may indicate that the dreamer is avoiding a problem or a difficult situation.
Lucid dreaming is a state in which the dreamer is aware that they are dreaming and can sometimes even control the events of the dream. This can be a very exciting and creative experience. Some people use lucid dreaming to practice skills or to overcome fears.`,
    questions: [
      {
        id: 1,
        question: 'The best title for the passage is ...',
        options: ['The importance of sleep', 'Why we dream', 'Common types of dreams', 'All about dreams'],
        correctAnswer: 3
      },
      {
        id: 2,
        question: 'According to the passage, most dreams last for ...',
        options: ['several hours', '5 to 20 minutes', 'the whole night', 'only a few seconds'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'Some scientists believe that dreams help the brain to ...',
        options: ['forget everything', 'process information and emotions', 'stay awake', 'stop thinking'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'A "falling" dream may be a sign of ...',
        options: ['freedom', 'happiness', 'insecurity', 'excitement'],
        correctAnswer: 2
      },
      {
        id: 5,
        question: 'Lucid dreaming is when the dreamer ...',
        options: ['is in a deep sleep', 'cannot remember the dream', 'is aware that they are dreaming', 'is having a nightmare'],
        correctAnswer: 2
      },
      {
        id: 6,
        question: 'The passage mentions that dreams usually become ... as the night goes on.',
        options: ['shorter', 'longer', 'more boring', 'less frequent'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: '"Being chased" in a dream may indicate that the dreamer is ...',
        options: ['looking for a job', 'avoiding a problem', 'running a race', 'very fast'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'Which of the following is NOT true according to the passage?',
        options: ['Everyone dreams.', 'Some people dream in color.', 'Dreams can last for several hours.', 'Lucid dreaming can be a creative experience.'],
        correctAnswer: 2
      }
    ]
  },
  {
    id: 8,
    title: 'Fleming and Penicillin',
    text: `In 1928, a Scottish scientist named Alexander Fleming was working in his laboratory at St. Mary's Hospital in London. He was studying a type of bacteria called staphylococci. One day, he noticed that one of his culture plates had been contaminated with a blue-green mold. To his surprise, he saw that the bacteria around the mold had been destroyed.
Fleming identified the mold as Penicillium notatum. He realized that the mold was producing a substance that could kill bacteria. He called this substance "penicillin." Fleming published his findings, but he was unable to produce enough penicillin to use as a medicine.
It wasn't until the late 1930s that two other scientists, Howard Florey and Ernst Chain, began to work on penicillin. They were able to develop a way to produce large quantities of the drug. In 1941, penicillin was used for the first time to treat a human patient, and it proved to be a life-saving medicine.
Penicillin was the first "antibiotic," a drug that can kill or inhibit the growth of bacteria. It revolutionized medicine and saved countless lives, especially during World War II. In 1945, Fleming, Florey, and Chain were awarded the Nobel Prize in Physiology or Medicine for their discovery and development of penicillin.`,
    questions: [
      {
        id: 1,
        question: 'Alexander Fleming was a ... scientist.',
        options: ['London', 'Scottish', 'American', 'French'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What did Fleming notice on one of his culture plates?',
        options: ['a new type of bacteria', 'a blue-green mold', 'a piece of bread', 'some dust'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'Fleming called the substance produced by the mold ...',
        options: ['staphylococci', 'antibiotic', 'penicillin', 'medicine'],
        correctAnswer: 2
      },
      {
        id: 4,
        question: 'Who developed a way to produce large quantities of penicillin?',
        options: ['Alexander Fleming', 'Howard Florey and Ernst Chain', 'St. Mary\'s Hospital', 'The Nobel Prize committee'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'Penicillin was first used to treat a human patient in ...',
        options: ['1928', '1930', '1941', '1945'],
        correctAnswer: 2
      },
      {
        id: 6,
        question: 'An "antibiotic" is a drug that can ...',
        options: ['kill viruses', 'kill or inhibit the growth of bacteria', 'make you sleep', 'cause headaches'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'Fleming, Florey, and Chain were awarded the ... in 1945.',
        options: ['Oscar', 'Nobel Prize', 'Pulitzer Prize', 'Gold Medal'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The discovery of penicillin was especially important during ...',
        options: ['World War I', 'World War II', 'the 19th century', 'the summer'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 9,
    title: 'Identical Twins',
    text: `Identical twins are two people who come from the same egg and have exactly the same genes. They are always the same sex and look very much alike. However, even though they have the same DNA, they are not exactly the same person.
Scientists have been studying identical twins for many years to understand the roles of "nature" (genes) and "nurture" (environment) in human development. They have found that while genes play a large role in determining physical characteristics and some personality traits, the environment also has a significant impact.
For example, identical twins may have different interests, hobbies, and career paths. They may also have different health issues, depending on their lifestyle choices and environmental exposures. Some studies have even shown that identical twins can have different fingerprints, although they are very similar.
One of the most interesting areas of research is the study of identical twins who were separated at birth and raised in different environments. These studies have shown that despite being raised apart, these twins often have many surprising similarities in their personalities, interests, and even their choice of spouse.`,
    questions: [
      {
        id: 1,
        question: 'Identical twins come from ...',
        options: ['different eggs', 'the same egg', 'different parents', 'the same environment'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'Identical twins always have the same ...',
        options: ['fingerprints', 'sex', 'hobbies', 'career paths'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: '"Nature" refers to ... in human development.',
        options: ['environment', 'genes', 'school', 'friends'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: '"Nurture" refers to ... in human development.',
        options: ['genes', 'DNA', 'environment', 'parents'],
        correctAnswer: 2
      },
      {
        id: 5,
        question: 'Identical twins may have different health issues depending on their ...',
        options: ['genes', 'lifestyle choices', 'sex', 'age'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'Studies of twins separated at birth have shown that they often have ...',
        options: ['no similarities', 'many surprising similarities', 'different personalities', 'the same fingerprints'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'Even though identical twins have the same DNA, they are ...',
        options: ['exactly the same person', 'not exactly the same person', 'always different sexes', 'never look alike'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The main idea of the passage is ...',
        options: ['how to raise twins', 'the difference between identical and fraternal twins', 'the roles of nature and nurture in identical twins', 'the importance of fingerprints'],
        correctAnswer: 2
      }
    ]
  },
  {
    id: 10,
    title: 'The Detective in the Restaurant',
    text: `One evening, a famous detective was having dinner in a small restaurant. He noticed a man sitting at a table near the window. The man was dressed in a expensive suit and was eating a very large meal. However, the detective noticed something strange. The man was using his left hand to eat, but he was wearing his watch on his left wrist.
The detective also noticed that the man was constantly looking at his watch and seemed to be in a hurry. When the man finished his meal, he called the waiter and asked for the bill. He paid with a large banknote and told the waiter to keep the change.
As the man was leaving the restaurant, the detective followed him. The man walked quickly to a car parked around the corner and drove away. The detective noted the license plate number and went back to the restaurant.
He asked the waiter if he had ever seen the man before. The waiter said that the man was a regular customer and that he always paid with large banknotes. The detective then realized that the man was a notorious bank robber who had been missing for several months. He called the police and gave them the license plate number and the description of the man.`,
    questions: [
      {
        id: 1,
        question: 'Where was the detective having dinner?',
        options: ['at home', 'in a small restaurant', 'in a large hotel', 'on a train'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What did the detective notice about the man\'s eating habits?',
        options: ['He was eating very slowly.', 'He was using his left hand to eat.', 'He was not hungry.', 'He was eating with his fingers.'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'Why did the detective think it was strange that the man wore his watch on his left wrist?',
        options: ['Because it was a cheap watch.', 'Because he was using his left hand to eat.', 'Because it was broken.', 'Because he was in a hurry.'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'The man paid the bill with a ...',
        options: ['credit card', 'small coin', 'large banknote', 'check'],
        correctAnswer: 2
      },
      {
        id: 5,
        question: 'The man told the waiter to ...',
        options: ['give him the change', 'keep the change', 'call a taxi', 'bring more food'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'What did the detective do after the man left the restaurant?',
        options: ['He went to sleep.', 'He followed him.', 'He finished his dinner.', 'He talked to the manager.'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'The detective realized that the man was a ...',
        options: ['famous actor', 'notorious bank robber', 'doctor', 'waiter'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The detective gave the police the man\'s ...',
        options: ['phone number', 'address', 'license plate number and description', 'name'],
        correctAnswer: 2
      }
    ]
  },
  {
    id: 11,
    title: 'Artificial Intelligence',
    text: `Artificial Intelligence (AI) is the simulation of human intelligence processes by machines, especially computer systems. These processes include learning, reasoning, and self-correction. AI is being used in many fields today, from healthcare to finance and transportation.
One of the most common applications of AI is in virtual assistants like Siri and Alexa. These systems use natural language processing to understand and respond to human speech. AI is also used in self-driving cars, which use sensors and algorithms to navigate roads without human intervention.
In healthcare, AI is being used to diagnose diseases more accurately and quickly than human doctors. For example, AI algorithms can analyze medical images to detect signs of cancer or other conditions. In finance, AI is used to detect fraudulent transactions and to make investment decisions.
While AI offers many benefits, it also raises some concerns. Some people worry that AI will lead to job losses as machines replace human workers. Others are concerned about the ethical implications of AI, such as the potential for bias in algorithms or the loss of privacy. Despite these concerns, AI is likely to play an increasingly important role in our lives in the future.`,
    questions: [
      {
        id: 1,
        question: 'What does AI stand for?',
        options: ['Automated Intelligence', 'Artificial Intelligence', 'Advanced Information', 'Actual Intelligence'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'Which of the following is NOT an AI process mentioned in the text?',
        options: ['Learning', 'Reasoning', 'Self-correction', 'Physical exercise'],
        correctAnswer: 3
      },
      {
        id: 3,
        question: 'Virtual assistants use ... to understand human speech.',
        options: ['natural language processing', 'self-driving algorithms', 'medical imaging', 'fraud detection'],
        correctAnswer: 0
      },
      {
        id: 4,
        question: 'How is AI used in healthcare?',
        options: ['To drive ambulances', 'To diagnose diseases', 'To clean hospitals', 'To cook meals for patients'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'In finance, AI is used to detect ...',
        options: ['new customers', 'fraudulent transactions', 'bank locations', 'old coins'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'What is one concern people have about AI?',
        options: ['It will make life too easy.', 'It will lead to job losses.', 'It will be too expensive.', 'It will not work in the rain.'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'AI algorithms can analyze ... to detect signs of cancer.',
        options: ['blood samples', 'medical images', 'patient voices', 'hospital bills'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The text suggests that AI will ... in the future.',
        options: ['disappear', 'play an increasingly important role', 'only be used in schools', 'be replaced by robots'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 12,
    title: 'Climate Change',
    text: `Climate change refers to long-term shifts in temperatures and weather patterns. These shifts may be natural, but since the 1800s, human activities have been the main driver of climate change, primarily due to the burning of fossil fuels like coal, oil, and gas.
Burning fossil fuels generates greenhouse gas emissions that act like a blanket wrapped around the Earth, trapping the sun’s heat and raising temperatures. Examples of greenhouse gas emissions that are causing climate change include carbon dioxide and methane. These come from using gasoline for driving a car or coal for heating a building, for example.
The consequences of climate change now include, among others, intense droughts, water scarcity, severe fires, rising sea levels, flooding, melting polar ice, catastrophic storms and declining biodiversity. Climate change can affect our health, ability to grow food, housing, safety and work.
We can all help limit climate change. From the way we travel, to the electricity we use and the food we eat, we can make a difference. Switching to renewable energy sources like wind and solar power is one of the most effective ways to reduce emissions. Planting trees and protecting forests also helps, as trees absorb carbon dioxide from the atmosphere.`,
    questions: [
      {
        id: 1,
        question: 'What is the main driver of climate change since the 1800s?',
        options: ['Volcanic eruptions', 'Human activities', 'Changes in the sun', 'Ocean currents'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'Burning fossil fuels generates ...',
        options: ['oxygen', 'greenhouse gas emissions', 'clean water', 'fresh air'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'Greenhouse gases act like a ... around the Earth.',
        options: ['shield', 'blanket', 'filter', 'mirror'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'Which of the following is a greenhouse gas mentioned in the text?',
        options: ['Nitrogen', 'Carbon dioxide', 'Helium', 'Argon'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What is one consequence of climate change?',
        options: ['Lower sea levels', 'Intense droughts', 'More polar ice', 'Fewer storms'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'How can we help limit climate change?',
        options: ['By burning more coal', 'By switching to renewable energy', 'By cutting down trees', 'By driving more gasoline cars'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'Trees help by absorbing ... from the atmosphere.',
        options: ['oxygen', 'carbon dioxide', 'methane', 'nitrogen'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'Renewable energy sources include ...',
        options: ['coal and oil', 'wind and solar power', 'gasoline and gas', 'wood and charcoal'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 13,
    title: 'The Importance of Sports',
    text: `Sports play a vital role in our lives. They are not just about winning or losing; they are about physical fitness, mental health, and character building. Engaging in sports regularly helps in maintaining a healthy weight, strengthening muscles and bones, and improving cardiovascular health.
Beyond the physical benefits, sports also have a significant impact on mental well-being. They help in reducing stress, anxiety, and depression by releasing endorphins, which are natural mood lifters. Sports also teach important life skills such as teamwork, leadership, and discipline.
In a team sport, players must work together to achieve a common goal. This teaches them how to communicate effectively, support each other, and handle both success and failure gracefully. Leadership skills are developed when players take on roles like captain, where they have to motivate and guide their teammates.
Furthermore, sports promote a sense of community and belonging. They bring people from different backgrounds together and foster a spirit of sportsmanship and fair play. Whether it's playing a game of football in the neighborhood or competing at a professional level, sports have the power to inspire and unite people.`,
    questions: [
      {
        id: 1,
        question: 'Sports are important for ...',
        options: ['only physical fitness', 'only winning', 'physical fitness, mental health, and character building', 'only making money'],
        correctAnswer: 2
      },
      {
        id: 2,
        question: 'Regularly engaging in sports helps in ...',
        options: ['gaining weight', 'strengthening muscles and bones', 'increasing stress', 'weakening the heart'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What are endorphins?',
        options: ['A type of muscle', 'Natural mood lifters', 'A sports equipment', 'A type of injury'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'Team sports teach players how to ...',
        options: ['play alone', 'work together to achieve a common goal', 'ignore their teammates', 'always win'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'How are leadership skills developed in sports?',
        options: ['By playing many games', 'By taking on roles like captain', 'By watching sports on TV', 'By buying expensive gear'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'Sports promote a sense of ...',
        options: ['competition only', 'community and belonging', 'loneliness', 'anger'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'Sportsmanship involves ...',
        options: ['cheating to win', 'fair play', 'shouting at the referee', 'ignoring the rules'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The text suggests that sports have the power to ...',
        options: ['divide people', 'inspire and unite people', 'make people lazy', 'cause more problems'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 14,
    title: 'Tourism in Egypt',
    text: `Egypt is one of the world's most popular tourist destinations, known for its rich history, ancient monuments, and beautiful landscapes. The country's tourism industry is a major contributor to its economy, providing jobs for millions of people.
The most famous attractions in Egypt are the Pyramids of Giza and the Great Sphinx. These ancient structures, built thousands of years ago, continue to amaze visitors from all over the world. Other popular sites include the Valley of the Kings in Luxor, the temples of Abu Simbel, and the historic city of Alexandria.
In addition to its historical sites, Egypt offers beautiful beaches along the Red Sea and the Mediterranean. Cities like Sharm El-Sheikh and Hurghada are famous for their crystal-clear waters and vibrant coral reefs, making them ideal for diving and snorkeling.
The Egyptian government is working hard to promote tourism and ensure the safety of visitors. New museums, such as the Grand Egyptian Museum, are being built to showcase the country's vast collection of artifacts. Tourism not only brings in foreign currency but also helps in preserving Egypt's cultural heritage for future generations.`,
    questions: [
      {
        id: 1,
        question: 'Why is Egypt a popular tourist destination?',
        options: ['For its modern factories', 'For its rich history and ancient monuments', 'For its cold weather', 'For its large forests'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'The tourism industry is a major contributor to Egypt\'s ...',
        options: ['agriculture', 'economy', 'education', 'healthcare'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'Which of the following is a famous attraction in Giza?',
        options: ['The Valley of the Kings', 'The Pyramids', 'Abu Simbel', 'The Library of Alexandria'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'Luxor is home to the ...',
        options: ['Great Sphinx', 'Valley of the Kings', 'Red Sea', 'Mediterranean Sea'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'Sharm El-Sheikh and Hurghada are famous for ...',
        options: ['their ancient temples', 'their beautiful beaches and coral reefs', 'their large museums', 'their historic libraries'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'What is the Grand Egyptian Museum?',
        options: ['An ancient pyramid', 'A new museum being built', 'A famous beach', 'A historic city'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'Tourism helps in ... Egypt\'s cultural heritage.',
        options: ['destroying', 'preserving', 'forgetting', 'ignoring'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'Tourism brings in ... to the country.',
        options: ['foreign currency', 'more pollution', 'less jobs', 'fewer visitors'],
        correctAnswer: 0
      }
    ]
  },
  {
    id: 15,
    title: 'The Internet of Things',
    text: `The Internet of Things (IoT) refers to the network of physical objects—"things"—that are embedded with sensors, software, and other technologies for the purpose of connecting and exchanging data with other devices and systems over the internet.
These devices range from ordinary household objects like smart thermostats and light bulbs to sophisticated industrial tools. IoT allows for greater automation and efficiency in many areas of life. For example, a smart home system can automatically adjust the temperature and lighting based on the owner's preferences and schedule.
In the business world, IoT is used to monitor supply chains, track inventory, and improve manufacturing processes. In healthcare, wearable devices can monitor a patient's vital signs and send the data to their doctor in real-time. This allows for better monitoring and early detection of health issues.
However, the widespread use of IoT also raises security and privacy concerns. With so many devices connected to the internet, there is a risk of data breaches and unauthorized access. It is important for manufacturers and users to take steps to secure their devices and protect their data. Despite these challenges, IoT is expected to continue growing and transforming the way we live and work.`,
    questions: [
      {
        id: 1,
        question: 'What does IoT stand for?',
        options: ['Internet of Technology', 'Internet of Things', 'Information of Tools', 'Internal of Tasks'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'IoT devices are embedded with ...',
        options: ['only software', 'sensors, software, and other technologies', 'only batteries', 'only wires'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What is an example of a smart home device?',
        options: ['A traditional chair', 'A smart thermostat', 'A regular book', 'A wooden table'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'IoT allows for greater ... in many areas of life.',
        options: ['manual labor', 'automation and efficiency', 'confusion', 'waste of time'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'In healthcare, wearable devices can monitor ...',
        options: ['a patient\'s dreams', 'a patient\'s vital signs', 'a patient\'s bank account', 'a patient\'s favorite movies'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'What is a major concern with IoT?',
        options: ['Devices are too small.', 'Security and privacy concerns', 'Devices are too cheap.', 'Devices do not use electricity.'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'IoT is used in business to track ...',
        options: ['employee hobbies', 'inventory', 'office furniture', 'lunch breaks'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The text suggests that IoT will ...',
        options: ['stop growing', 'continue growing and transforming our lives', 'only be used in homes', 'be replaced by the radio'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 16,
    title: 'The silence of the Reference Library',
    text: `The silence of the Reference Library was broken only by an occasional cough and by the sound of pages being turned over. There were about twenty people in the room, with their heads bent over their books. The assistant librarian in charge sat at a desk. She glanced at Omar as he came in, then went on with her work. Omar walked around the room almost on tiptoe, afraid of disturbing the industrious readers. The shelves were filled with thick volumes. He found nothing interesting, until he came to photography section, which was one of his hobbies. The books in this section were on a high shelf out of his reach, so he had to fetch a small ladder to get one down. Unfortunately, as he was climbing down the ladder, the book slipped from his grasp and fell to the floor with a loud crash. Twenty pairs of eyes looked up at him simultaneously annoyed by this disturbance. Omar felt himself go red as he picked up his book. He found the assistant standing alongside him. "You must be more careful when you are handling these books," she said severely. She turned to go back to her desk. Then a sudden thought struck her. "How old are you?" she asked Omar. "Thirteen," he replied. "You're not allowed in here under the age of fourteen, you know," the assistant said. "Didn't you see the notice on the door?" Omar shook his head. He expected the assistant to ask him to leave. Instead, in a more kindly tone, she said: "Well, never mind. But make sure that you don't disturb the other readers again, otherwise I shall have to ask you to leave."`,
    questions: [
      {
        id: 1,
        question: 'The central idea of the passage is ...',
        options: ['reading is fun.', 'not to disturb others.', 'walk silently.', 'not following rules.'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'When Omar entered the Library, the librarian ...',
        options: ['did not take any notice of him.', 'asked him about his age.', 'didn\'t even glance at him.', 'did not take much notice of him.'],
        correctAnswer: 3
      },
      {
        id: 3,
        question: 'The library assistant ...',
        options: ['asked Omar to leave.', 'didn\'t ask Omar to leave.', 'asked Omar to borrow the book.', 'asked Omar to wait outside.'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'According to the passage, Omar ...',
        options: ['saw the notice on the door.', 'saw the notice, but he forgot that.', 'didn\'t see the notice on the door.', 'lied about seeing the notice.'],
        correctAnswer: 2
      },
      {
        id: 5,
        question: 'The antonym of the underlined word "industrious" is ...',
        options: ['lazy', 'hardworking', 'busy', 'active'],
        correctAnswer: 0
      },
      {
        id: 6,
        question: 'How many eyes looked up at Omar when the book slipped?',
        options: ['ten.', 'twenty', 'thirty', 'fourty'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'The word in bold "fetch" is closest in meaning to ...',
        options: ['distribute', 'go and bring', 'take', 'start'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'He walked around the room almost on tiptoe. This sentence shows that Omar ...',
        options: ['didn\'t want to distract the readers.', 'wanted to disturb the readers.', 'wanted to practise his hobby silently.', 'didn\'t want the assistant to ask him about his age.'],
        correctAnswer: 0
      }
    ]
  },
  {
    id: 17,
    title: 'The Great Green Wall',
    text: `The Great Green Wall is an ambitious project aimed at fighting desertification in the Sahel region of Africa. The goal is to plant a 8,000-kilometer-long wall of trees across the entire width of the continent, from Senegal in the west to Djibouti in the east.
Desertification is the process by which fertile land becomes desert, typically as a result of drought, deforestation, or inappropriate agriculture. In the Sahel, this process has led to food insecurity, poverty, and conflict. The Great Green Wall aims to reverse this trend by restoring degraded land and providing new opportunities for the people living in the region.
The project is not just about planting trees; it's about creating a mosaic of green and productive landscapes. This includes planting a variety of tree species, as well as promoting sustainable land management practices. The project also aims to create millions of jobs and help communities adapt to the effects of climate change.
Since its launch in 2007, the Great Green Wall has made significant progress. Millions of hectares of land have been restored, and millions of trees have been planted. However, there is still a long way to go. The project requires continued support and investment from the international community to achieve its full potential and transform the lives of millions of people in Africa.`,
    questions: [
      {
        id: 1,
        question: 'What is the main goal of the Great Green Wall?',
        options: ['To build a physical wall', 'To fight desertification', 'To create a new country', 'To build a long road'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'Where is the Great Green Wall being built?',
        options: ['In the Sahara Desert', 'In the Sahel region of Africa', 'In the Amazon rainforest', 'In the Middle East'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What is desertification?',
        options: ['The process of planting trees', 'The process by which fertile land becomes desert', 'A type of storm', 'A new farming technique'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'The Great Green Wall is ... long.',
        options: ['800 kilometers', '8,000 kilometers', '80,000 kilometers', '8 kilometers'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'The project aims to create ...',
        options: ['new deserts', 'millions of jobs', 'more conflict', 'less food'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'When was the Great Green Wall launched?',
        options: ['In 1990', 'In 2007', 'In 2020', 'In 2015'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'The project involves planting ...',
        options: ['only one type of tree', 'a variety of tree species', 'only grass', 'only flowers'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'What does the project require to achieve its full potential?',
        options: ['Less support', 'Continued support and investment', 'More desert', 'Fewer trees'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 101,
    title: 'The Rosetta Stone',
    text: `The Rosetta Stone is one of the most important archaeological finds in history. It is a large stone slab that was discovered in 1799 by French soldiers in the town of Rosetta (Rashid) in Egypt. The stone is famous because it provided the key to deciphering ancient Egyptian hieroglyphs.
The stone features the same text written in three different scripts: Ancient Egyptian hieroglyphs, Demotic script, and Ancient Greek. Because scholars could already read Ancient Greek, they were able to use the Greek text as a guide to understand the meaning of the hieroglyphs.
The breakthrough came in 1822, when a French scholar named Jean-François Champollion successfully deciphered the hieroglyphs. He realized that the symbols represented both sounds and ideas. This discovery opened up a wealth of information about ancient Egyptian history, culture, and religion that had been lost for centuries.
Today, the Rosetta Stone is kept in the British Museum in London, where it remains one of its most popular exhibits. It stands as a symbol of the power of language and the importance of cross-cultural understanding. The stone has also become a metaphor for any key that helps to solve a difficult problem or mystery.`,
    questions: [
      {
        id: 1,
        question: 'When was the Rosetta Stone discovered?',
        options: ['In 1799', 'In 1822', 'In 1900', 'In 1500'],
        correctAnswer: 0
      },
      {
        id: 2,
        question: 'Who discovered the Rosetta Stone?',
        options: ['Egyptian farmers', 'French soldiers', 'British explorers', 'Greek scholars'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'How many scripts are on the Rosetta Stone?',
        options: ['One', 'Two', 'Three', 'Four'],
        correctAnswer: 2
      },
      {
        id: 4,
        question: 'Which script on the stone could scholars already read?',
        options: ['Hieroglyphs', 'Demotic', 'Ancient Greek', 'Arabic'],
        correctAnswer: 2
      },
      {
        id: 5,
        question: 'Who successfully deciphered the hieroglyphs in 1822?',
        options: ['Napoleon Bonaparte', 'Jean-François Champollion', 'Alexander the Great', 'Howard Carter'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'The hieroglyphs represented both ...',
        options: ['numbers and letters', 'sounds and ideas', 'colors and shapes', 'animals and plants'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'Where is the Rosetta Stone kept today?',
        options: ['In the Egyptian Museum in Cairo', 'In the British Museum in London', 'In the Louvre in Paris', 'In the Metropolitan Museum in New York'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The Rosetta Stone is a symbol of the power of ...',
        options: ['war', 'language', 'money', 'nature'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 18,
    title: 'Telecommuting',
    text: `Telecommuting, also known as remote work or working from home, is a work arrangement in which employees do not commute to a central place of work. Instead, they use telecommunications technology, such as the internet and video conferencing, to perform their jobs from a remote location.
Telecommuting has become increasingly popular in recent years, driven by advances in technology and a growing desire for better work-life balance. It offers many benefits for both employees and employers. For employees, it can save time and money on commuting, reduce stress, and provide more flexibility in their schedules.
For employers, telecommuting can lead to increased productivity, lower overhead costs, and access to a wider pool of talent. It can also help in reducing the company's carbon footprint by decreasing the number of employees commuting to the office.
However, telecommuting also presents some challenges. It can lead to feelings of isolation and a lack of social interaction with colleagues. It can also be difficult to separate work and personal life when working from home. Furthermore, it requires a high level of self-discipline and effective communication skills. Despite these challenges, telecommuting is likely to remain a significant part of the modern workplace.`,
    questions: [
      {
        id: 1,
        question: 'What is telecommuting?',
        options: ['Working in a large office', 'Working from a remote location using technology', 'Traveling for work', 'Working in a factory'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What technology is commonly used for telecommuting?',
        options: ['The radio', 'The internet and video conferencing', 'The telegraph', 'The typewriter'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What is one benefit of telecommuting for employees?',
        options: ['More time spent commuting', 'More flexibility in their schedules', 'More stress', 'Less time with family'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'How can telecommuting benefit employers?',
        options: ['By increasing overhead costs', 'By increasing productivity', 'By limiting the talent pool', 'By increasing the carbon footprint'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What is a challenge of telecommuting?',
        options: ['Too much social interaction', 'Feelings of isolation', 'Easier to separate work and personal life', 'No need for self-discipline'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'Telecommuting can help reduce a company\'s ...',
        options: ['profits', 'carbon footprint', 'productivity', 'talent'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'Working from home requires a high level of ...',
        options: ['laziness', 'self-discipline', 'noise', 'confusion'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The text suggests that telecommuting will ...',
        options: ['disappear soon', 'remain a significant part of the modern workplace', 'only be used by doctors', 'be banned by governments'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 19,
    title: 'The Importance of Volunteering',
    text: `Volunteering is the act of giving your time and skills to help others without expecting any payment in return. It is a powerful way to make a positive impact in your community and to develop new skills and experiences.
There are many different ways to volunteer. You can help out at a local charity, participate in a community cleanup project, or mentor a young person. Volunteering can also involve using your professional skills, such as providing legal advice or designing a website for a non-profit organization.
Volunteering offers many benefits for the volunteer as well. it can help in building confidence, meeting new people, and gaining a sense of purpose. It can also be a great way to learn more about a particular field or to gain work experience that can be valuable for your career.
Furthermore, volunteering helps in strengthening communities. It brings people together and fosters a spirit of cooperation and mutual support. By working together to solve problems and help those in need, volunteers can create a more compassionate and resilient society. Whether it's a few hours a week or a one-time event, every bit of volunteering makes a difference.`,
    questions: [
      {
        id: 1,
        question: 'What is volunteering?',
        options: ['Working for a high salary', 'Giving time and skills to help others without payment', 'Buying things for yourself', 'Studying for an exam'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What is one way to volunteer mentioned in the text?',
        options: ['Going to the cinema', 'Helping out at a local charity', 'Sleeping all day', 'Playing video games'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'Volunteering can help a person gain ...',
        options: ['a lot of money', 'work experience', 'more stress', 'fewer friends'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'How does volunteering benefit the community?',
        options: ['By causing more problems', 'By strengthening communities and fostering cooperation', 'By making people more selfish', 'By dividing people'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'Volunteering can involve using ... skills.',
        options: ['only manual', 'professional', 'no', 'only physical'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'What can volunteering help build in a person?',
        options: ['Fear', 'Confidence', 'Anger', 'Boredom'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'Volunteering creates a more ... society.',
        options: ['selfish', 'compassionate and resilient', 'lazy', 'unfriendly'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The text suggests that ... bit of volunteering makes a difference.',
        options: ['no', 'every', 'only a large', 'only a small'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 20,
    title: 'Nanotechnology',
    text: `Nanotechnology is the branch of technology that deals with dimensions and tolerances of less than 100 nanometers, especially the manipulation of individual atoms and molecules. A nanometer is one-billionth of a meter, which is incredibly small.
Nanotechnology has the potential to revolutionize many fields, including medicine, electronics, and energy. In medicine, nanoparticles can be used to deliver drugs directly to diseased cells, reducing side effects and improving the effectiveness of treatments. They can also be used to create new types of diagnostic tools and sensors.
In electronics, nanotechnology is being used to create smaller, faster, and more efficient components. This allows for the development of more powerful computers and smaller mobile devices. In energy, nanotechnology can be used to create more efficient solar cells and better batteries for storing energy.
While nanotechnology offers many exciting possibilities, it also raises some concerns. Some people worry about the potential health and environmental risks of nanoparticles, as their small size may allow them to enter cells and tissues in ways that larger particles cannot. It is important for scientists and regulators to carefully study these risks and ensure that nanotechnology is developed safely and responsibly.`,
    questions: [
      {
        id: 1,
        question: 'What is nanotechnology?',
        options: ['Technology dealing with very large objects', 'Technology dealing with dimensions less than 100 nanometers', 'A type of space travel', 'A new way to grow plants'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'How small is a nanometer?',
        options: ['One-millionth of a meter', 'One-billionth of a meter', 'One-thousandth of a meter', 'One-meter'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'In medicine, nanoparticles can be used to ...',
        options: ['make people taller', 'deliver drugs directly to diseased cells', 'cook food', 'clean hospitals'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'How is nanotechnology used in electronics?',
        options: ['To make devices larger', 'To create smaller, faster, and more efficient components', 'To make devices heavier', 'To make devices more expensive'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'In energy, nanotechnology can help create better ...',
        options: ['coal mines', 'batteries for storing energy', 'oil wells', 'gasoline engines'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'What is one concern about nanotechnology?',
        options: ['It is too slow.', 'Potential health and environmental risks of nanoparticles', 'It is too loud.', 'It only works in the dark.'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'Nanotechnology involves the manipulation of individual ...',
        options: ['cells', 'atoms and molecules', 'planets', 'stars'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The text suggests that nanotechnology should be developed ...',
        options: ['as fast as possible without rules', 'safely and responsibly', 'only in secret', 'only for toys'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 21,
    title: 'The History of the Internet',
    text: `The Internet has transformed the way we live, work, and communicate. Its origins date back to the 1960s, when the United States Department of Defense developed ARPANET, a network designed to allow researchers to share information across different locations. This early network laid the foundation for the protocols that govern the modern Internet.
In the 1980s, the development of the Transmission Control Protocol and Internet Protocol (TCP/IP) allowed different networks to connect with each other, creating a "network of networks." This was a crucial step in the evolution of the Internet. However, it wasn't until the early 1990s that the Internet became accessible to the general public.
The invention of the World Wide Web by Tim Berners-Lee in 1989 was a major turning point. He developed the first web browser and the Hypertext Transfer Protocol (HTTP), which allowed users to easily navigate and access information on the Internet. The mid-1990s saw the rise of commercial web browsers and the beginning of the dot-com boom.
Today, the Internet is an integral part of our daily lives. We use it for everything from social media and online shopping to education and remote work. As technology continues to advance, the Internet will likely become even more deeply embedded in our society, with the rise of the Internet of Things and the development of faster, more reliable connections.`,
    questions: [
      {
        id: 1,
        question: 'What was the original purpose of ARPANET?',
        options: ['To provide social media', 'To allow researchers to share information', 'To sell products online', 'To play video games'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'When did the Internet become accessible to the general public?',
        options: ['In the 1960s', 'In the 1980s', 'In the early 1990s', 'In the 2000s'],
        correctAnswer: 2
      },
      {
        id: 3,
        question: 'Who invented the World Wide Web?',
        options: ['Bill Gates', 'Steve Jobs', 'Tim Berners-Lee', 'Mark Zuckerberg'],
        correctAnswer: 2
      },
      {
        id: 4,
        question: 'What protocol allowed different networks to connect with each other?',
        options: ['HTTP', 'TCP/IP', 'HTML', 'FTP'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What happened in the mid-1990s?',
        options: ['The invention of the computer', 'The rise of commercial web browsers', 'The end of the Internet', 'The development of ARPANET'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'The Internet is described as an ... part of our daily lives.',
        options: ['optional', 'integral', 'unnecessary', 'expensive'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'What is one future development mentioned in the text?',
        options: ['The end of the web', 'The Internet of Things', 'The return of the telegraph', 'The ban of social media'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The Internet started as a project by which department?',
        options: ['Department of Education', 'Department of Defense', 'Department of Energy', 'Department of Justice'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 22,
    title: 'Renewable Energy Sources',
    text: `Renewable energy sources are those that are naturally replenished on a human timescale. Unlike fossil fuels, which are finite and contribute to climate change, renewable energy sources offer a cleaner and more sustainable way to power our world. The most common types of renewable energy include solar, wind, hydroelectric, and geothermal energy.
Solar energy is captured using photovoltaic cells, which convert sunlight directly into electricity. It is a versatile source of energy that can be used for everything from small-scale residential systems to large-scale solar farms. Wind energy is generated by using wind turbines to capture the kinetic energy of the wind and convert it into electrical power.
Hydroelectric energy is produced by using the flow of water, typically from a dam or a river, to turn turbines and generate electricity. It is one of the oldest and most widely used forms of renewable energy. Geothermal energy is captured by tapping into the heat stored beneath the Earth's surface. This heat can be used for heating buildings or generating electricity in geothermal power plants.
The transition to renewable energy is essential for reducing greenhouse gas emissions and mitigating the effects of climate change. While there are challenges to overcome, such as the intermittency of some sources and the need for better energy storage, the continued development and adoption of renewable energy are crucial for a sustainable future.`,
    questions: [
      {
        id: 1,
        question: 'What is a key characteristic of renewable energy sources?',
        options: ['They are finite.', 'They are naturally replenished.', 'They contribute to climate change.', 'They are only used in cities.'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'How is solar energy captured?',
        options: ['Using wind turbines', 'Using photovoltaic cells', 'Using dams', 'Using coal'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What is wind energy generated from?',
        options: ['The heat of the sun', 'The kinetic energy of the wind', 'The flow of water', 'The Earth\'s core'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'Which form of renewable energy uses the flow of water?',
        options: ['Solar', 'Wind', 'Hydroelectric', 'Geothermal'],
        correctAnswer: 2
      },
      {
        id: 5,
        question: 'Where does geothermal energy come from?',
        options: ['The wind', 'The sun', 'Beneath the Earth\'s surface', 'Ocean waves'],
        correctAnswer: 2
      },
      {
        id: 6,
        question: 'Why is the transition to renewable energy essential?',
        options: ['To increase pollution', 'To reduce greenhouse gas emissions', 'To make energy more expensive', 'To stop using technology'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'What is one challenge mentioned for renewable energy?',
        options: ['They are too cheap.', 'Intermittency of some sources', 'They are too easy to build.', 'They produce too much smoke.'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'Renewable energy is described as a ... way to power our world.',
        options: ['dirty', 'sustainable', 'temporary', 'dangerous'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 23,
    title: 'The Great Barrier Reef',
    text: `The Great Barrier Reef, located off the coast of Queensland, Australia, is the world's largest coral reef system. It is composed of over 2,900 individual reefs and 900 islands, stretching for over 2,300 kilometers. The reef is so large that it can be seen from outer space and is one of the seven natural wonders of the world.
The reef is home to an incredible diversity of marine life, including thousands of species of fish, mollusks, and sea birds. It also provides a habitat for several endangered species, such as the green sea turtle and the dugong. The vibrant colors of the coral and the clear blue waters make it a popular destination for tourists and divers from around the world.
However, the Great Barrier Reef is facing significant threats. Climate change is the biggest threat, as rising ocean temperatures lead to coral bleaching. This occurs when coral polyps expel the algae that live in their tissues, causing the coral to turn white and potentially die. Other threats include pollution, overfishing, and the crown-of-thorns starfish, which feeds on coral.
Efforts are being made to protect and preserve the Great Barrier Reef. These include implementing regulations to reduce pollution, managing fishing activities, and conducting research to better understand and mitigate the effects of climate change. The survival of the reef is crucial for the health of the ocean and the many species that depend on it.`,
    questions: [
      {
        id: 1,
        question: 'Where is the Great Barrier Reef located?',
        options: ['Off the coast of Africa', 'Off the coast of Australia', 'In the Caribbean Sea', 'In the Mediterranean Sea'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'How long is the Great Barrier Reef?',
        options: ['230 kilometers', '2,300 kilometers', '23,000 kilometers', '23 kilometers'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What is the biggest threat to the Great Barrier Reef?',
        options: ['Tourism', 'Climate change', 'Boating', 'Shark attacks'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What happens during coral bleaching?',
        options: ['The coral turns green.', 'The coral turns white.', 'The coral grows faster.', 'The coral becomes stronger.'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'Which endangered species is mentioned in the text?',
        options: ['The blue whale', 'The green sea turtle', 'The great white shark', 'The polar bear'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'The Great Barrier Reef is one of the seven ... wonders of the world.',
        options: ['man-made', 'natural', 'ancient', 'modern'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'What animal feeds on the coral and is a threat to the reef?',
        options: ['Dolphins', 'Crown-of-thorns starfish', 'Sea turtles', 'Crabs'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The reef is composed of over ... individual reefs.',
        options: ['290', '2,900', '29,000', '29'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 24,
    title: 'Artificial Intelligence in Daily Life',
    text: `Artificial Intelligence (AI) is no longer just a concept from science fiction; it is now a part of our daily lives. AI refers to the simulation of human intelligence in machines that are programmed to think and learn like humans. We interact with AI in many ways, often without even realizing it.
One of the most common applications of AI is in virtual assistants, such as Siri and Alexa. These assistants use natural language processing to understand and respond to our requests. AI is also used in recommendation systems, which suggest movies on Netflix, products on Amazon, and music on Spotify based on our previous behavior.
In the field of transportation, AI is being used to develop self-driving cars and to optimize traffic flow in cities. In healthcare, AI is being used to analyze medical images, to assist in diagnosis, and to develop personalized treatment plans for patients. AI is also used in finance to detect fraudulent transactions and to manage investment portfolios.
While AI offers many benefits, it also raises important ethical questions. These include concerns about job displacement, privacy, and the potential for bias in AI algorithms. As AI continues to evolve, it is crucial for society to address these challenges and to ensure that AI is developed and used in a way that benefits everyone.`,
    questions: [
      {
        id: 1,
        question: 'What does AI refer to?',
        options: ['A type of robot', 'Simulation of human intelligence in machines', 'A new computer language', 'A type of video game'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What technology do virtual assistants use to understand us?',
        options: ['Radio waves', 'Natural language processing', 'Morse code', 'Telepathy'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'How is AI used in healthcare?',
        options: ['To cook meals', 'To analyze medical images', 'To clean rooms', 'To drive ambulances'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What is a common use of AI in finance?',
        options: ['To print money', 'To detect fraudulent transactions', 'To build banks', 'To sell insurance'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What is an ethical concern mentioned about AI?',
        options: ['It is too expensive.', 'Job displacement', 'It is too slow.', 'It uses too much electricity.'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'Recommendation systems suggest products based on ...',
        options: ['random choice', 'previous behavior', 'the weather', 'the time of day'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'AI is being used to develop ... cars.',
        options: ['flying', 'self-driving', 'underwater', 'steam-powered'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The text suggests that AI is now a part of our ... lives.',
        options: ['future', 'daily', 'imaginary', 'secret'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 25,
    title: 'The Importance of Biodiversity',
    text: `Biodiversity refers to the variety of life on Earth, including the different species of plants, animals, and microorganisms, as well as the ecosystems they form. Biodiversity is essential for the health of our planet and for the well-being of humans. It provides us with food, clean water, medicine, and many other essential services.
Ecosystems with high biodiversity are more resilient to changes and disturbances, such as climate change and disease. For example, a diverse forest is more likely to survive a pest outbreak than a forest with only one type of tree. Biodiversity also plays a crucial role in regulating the Earth's climate and in cycling nutrients through the environment.
However, biodiversity is currently facing a significant crisis. Human activities, such as habitat destruction, pollution, and overexploitation of resources, are leading to a rapid loss of species. This loss of biodiversity can have serious consequences, including the collapse of ecosystems and the loss of essential services that we depend on.
Protecting and preserving biodiversity is a global challenge that requires collective action. This includes creating protected areas, restoring degraded ecosystems, and promoting sustainable practices in agriculture, fishing, and forestry. By protecting biodiversity, we are not only saving the many species that share our planet but also ensuring a healthy and sustainable future for ourselves.`,
    questions: [
      {
        id: 1,
        question: 'What does biodiversity refer to?',
        options: ['The number of people on Earth', 'The variety of life on Earth', 'The amount of water in the ocean', 'The types of rocks in the ground'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'Why are diverse ecosystems more resilient?',
        options: ['They are larger.', 'They can better survive changes and disturbances.', 'They are more beautiful.', 'They are easier to study.'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What is one essential service provided by biodiversity?',
        options: ['Electricity', 'Clean water', 'Internet', 'Transportation'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What is a major cause of biodiversity loss?',
        options: ['Planting trees', 'Habitat destruction', 'Studying animals', 'Using renewable energy'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What can happen if biodiversity is lost?',
        options: ['Ecosystems become stronger.', 'Collapse of ecosystems', 'More food becomes available.', 'The climate becomes more stable.'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'Biodiversity plays a role in regulating the Earth\'s ...',
        options: ['rotation', 'climate', 'tides', 'gravity'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'What is one way to protect biodiversity mentioned in the text?',
        options: ['Building more cities', 'Creating protected areas', 'Using more resources', 'Cutting down forests'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The text suggests that protecting biodiversity is a ... challenge.',
        options: ['local', 'global', 'simple', 'minor'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 26,
    title: 'The History of Space Exploration',
    text: `Space exploration began in the mid-20th century, driven by the Cold War competition between the United States and the Soviet Union. The "Space Race" officially started in 1957 when the Soviet Union launched Sputnik 1, the first artificial satellite to orbit the Earth. This event shocked the world and prompted the U.S. to accelerate its own space program.
In 1961, Yuri Gagarin became the first human to travel into space, completing one orbit of the Earth. This was another major milestone for the Soviet Union. The United States responded with the Apollo program, which aimed to land a man on the Moon. This goal was achieved in 1969, when Neil Armstrong and Buzz Aldrin became the first humans to walk on the lunar surface.
Since the end of the Space Race, space exploration has become a more collaborative effort. The International Space Station (ISS), launched in 1998, is a joint project involving multiple space agencies, including NASA, Roscosmos, ESA, JAXA, and CSA. It serves as a research laboratory where astronauts conduct experiments in microgravity.
Today, space exploration is entering a new era, with the rise of private space companies like SpaceX and Blue Origin. These companies are working to reduce the cost of space travel and to make it more accessible. Future goals include returning humans to the Moon, establishing a permanent base there, and eventually sending humans to Mars.`,
    questions: [
      {
        id: 1,
        question: 'When did space exploration begin?',
        options: ['In the early 19th century', 'In the mid-20th century', 'In the late 18th century', 'In the 21st century'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What was the first artificial satellite to orbit the Earth?',
        options: ['Apollo 11', 'Sputnik 1', 'Explorer 1', 'Voyager 1'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'Who was the first human to travel into space?',
        options: ['Neil Armstrong', 'Yuri Gagarin', 'Buzz Aldrin', 'John Glenn'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What was the main goal of the Apollo program?',
        options: ['To build a space station', 'To land a man on the Moon', 'To explore Mars', 'To study the sun'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'When did humans first walk on the Moon?',
        options: ['In 1957', 'In 1961', 'In 1969', 'In 1998'],
        correctAnswer: 2
      },
      {
        id: 6,
        question: 'The International Space Station (ISS) is a ... project.',
        options: ['private', 'collaborative', 'secret', 'military'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'What is one goal of private space companies?',
        options: ['To stop space travel', 'To reduce the cost of space travel', 'To build more weapons', 'To hide information'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'Where do astronauts conduct experiments on the ISS?',
        options: ['In a desert', 'In a research laboratory in microgravity', 'In an underwater base', 'In a high-altitude plane'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 27,
    title: 'The Impact of Social Media on Youth',
    text: `Social media has become an inseparable part of the lives of young people today. Platforms like Instagram, TikTok, and Snapchat allow them to connect with friends, share their experiences, and express their creativity. However, the widespread use of social media also has significant impacts, both positive and negative.
On the positive side, social media can provide a sense of community and belonging. It allows young people to find others with similar interests and to support each other. It can also be a valuable tool for learning and for staying informed about current events. Many young people use social media to raise awareness about important social and environmental issues.
On the negative side, social media can contribute to feelings of anxiety, depression, and low self-esteem. The constant comparison with others' "perfect" lives can lead to a distorted sense of reality. Cyberbullying is another major concern, as it can have devastating effects on the mental health of victims. Furthermore, the addictive nature of social media can lead to excessive screen time and a lack of physical activity.
It is important for young people to develop digital literacy skills and to use social media in a healthy and responsible way. This includes being mindful of the content they consume, setting limits on their screen time, and being kind and respectful to others online. Parents and educators also play a crucial role in guiding young people and helping them navigate the challenges of the digital world.`,
    questions: [
      {
        id: 1,
        question: 'What is one positive aspect of social media for youth?',
        options: ['It causes anxiety.', 'It provides a sense of community.', 'It leads to cyberbullying.', 'It reduces physical activity.'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What can constant comparison on social media lead to?',
        options: ['Higher self-esteem', 'A distorted sense of reality', 'Better physical health', 'More friends'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What is cyberbullying?',
        options: ['A type of online game', 'Bullying that takes place online', 'A way to make new friends', 'A digital literacy skill'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'The addictive nature of social media can lead to ...',
        options: ['more sleep', 'excessive screen time', 'better grades', 'more exercise'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What skills should young people develop to use social media safely?',
        options: ['Gaming skills', 'Digital literacy skills', 'Cooking skills', 'Driving skills'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'Social media allows young people to raise awareness about ...',
        options: ['nothing', 'important social and environmental issues', 'only their own hobbies', 'only video games'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'Who plays a crucial role in guiding young people online?',
        options: ['Only celebrities', 'Parents and educators', 'Only the police', 'Only software developers'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'Social media is described as an ... part of young people\'s lives.',
        options: ['unimportant', 'inseparable', 'optional', 'expensive'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 28,
    title: 'The Benefits of Learning a Second Language',
    text: `In today's globalized world, learning a second language offers numerous benefits. It is not just about being able to communicate with more people; it also has a significant impact on cognitive development, cultural understanding, and career opportunities.
Research has shown that learning a second language can improve cognitive functions such as memory, problem-solving, and multitasking. It challenges the brain to recognize and negotiate meaning in different systems of communication. Bilingual individuals often show greater mental flexibility and a delayed onset of age-related cognitive decline, such as dementia.
Learning a second language also fosters cultural understanding and empathy. It allows individuals to experience another culture from the inside and to gain a deeper appreciation for its traditions, values, and perspectives. This can lead to more meaningful interactions and a more open-minded worldview.
In terms of career opportunities, being bilingual is a valuable asset in many fields. It can open doors to international jobs and allow individuals to work more effectively in diverse teams. Many employers value the communication skills and cultural competence that come with learning another language. Whether for personal growth or professional advancement, learning a second language is a rewarding endeavor.`,
    questions: [
      {
        id: 1,
        question: 'What is one cognitive benefit of learning a second language?',
        options: ['It reduces memory.', 'It improves problem-solving.', 'It makes multitasking harder.', 'It causes confusion.'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'How does learning a language affect age-related cognitive decline?',
        options: ['It speeds it up.', 'It has no effect.', 'It can delay its onset.', 'It makes it worse.'],
        correctAnswer: 2
      },
      {
        id: 3,
        question: 'What does learning a second language foster?',
        options: ['Cultural understanding and empathy', 'Isolation', 'Narrow-mindedness', 'Conflict'],
        correctAnswer: 0
      },
      {
        id: 4,
        question: 'How can being bilingual help in a career?',
        options: ['By limiting job options', 'By opening doors to international jobs', 'By making communication harder', 'By reducing salary'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'Bilingual individuals often show greater ...',
        options: ['mental rigidity', 'mental flexibility', 'laziness', 'fear'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'Learning a language allows you to experience a culture from ...',
        options: ['the outside only', 'the inside', 'a distance', 'books only'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'What do many employers value in bilingual individuals?',
        options: ['Only their age', 'Communication skills and cultural competence', 'Only their physical strength', 'Only their hobbies'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The text suggests that learning a second language is a ... endeavor.',
        options: ['wasteful', 'rewarding', 'boring', 'useless'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 29,
    title: 'The Future of Transportation',
    text: `The way we move from one place to another is on the verge of a major transformation. Driven by advances in technology and a growing need for more sustainable and efficient solutions, the future of transportation promises to be faster, cleaner, and more connected.
One of the most exciting developments is the Hyperloop, a high-speed transportation system that uses pods in low-pressure tubes to travel at speeds of over 1,000 kilometers per hour. This could potentially reduce travel times between major cities from hours to minutes. Another major trend is the development of electric and autonomous vehicles, which aim to reduce carbon emissions and improve road safety.
In cities, we are seeing the rise of "micro-mobility" solutions, such as electric scooters and bike-sharing programs. These offer a convenient and eco-friendly way to travel short distances and reduce traffic congestion. Furthermore, the concept of "Urban Air Mobility" is being explored, with the development of electric vertical take-off and landing (eVTOL) aircraft that could serve as air taxis.
While these technologies offer many benefits, they also present challenges, such as the need for new infrastructure, regulatory frameworks, and public acceptance. However, the continued innovation in transportation is essential for creating more livable cities and a more sustainable future for our planet.`,
    questions: [
      {
        id: 1,
        question: 'What is the Hyperloop?',
        options: ['A new type of airplane', 'A high-speed transportation system using pods in tubes', 'A type of boat', 'A new bicycle design'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What speed could the Hyperloop potentially reach?',
        options: ['100 km/h', '1,000 km/h', '500 km/h', '2,000 km/h'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What is a major goal of electric and autonomous vehicles?',
        options: ['To increase emissions', 'To reduce carbon emissions and improve safety', 'To make cars more expensive', 'To increase traffic'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What are examples of micro-mobility solutions?',
        options: ['Trains and buses', 'Electric scooters and bike-sharing', 'Airplanes and ships', 'Trucks and vans'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What does "Urban Air Mobility" involve?',
        options: ['Flying to the moon', 'Electric vertical take-off and landing aircraft', 'Building more roads', 'Using more trains'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'What is one challenge for future transportation technologies?',
        options: ['They are too simple.', 'The need for new infrastructure', 'They are too cheap.', 'They don\'t use technology.'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'The future of transportation is described as being ...',
        options: ['slower and dirtier', 'faster, cleaner, and more connected', 'more expensive and difficult', 'only for the rich'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'Innovation in transportation is essential for creating more ... cities.',
        options: ['crowded', 'livable', 'polluted', 'noisy'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 30,
    title: 'The Importance of Sustainable Agriculture',
    text: `Sustainable agriculture is a way of farming that focuses on producing food while protecting the environment, supporting communities, and ensuring the long-term viability of the land. It is an essential alternative to industrial agriculture, which often relies on heavy use of chemicals and can lead to soil degradation and water pollution.
Key practices in sustainable agriculture include crop rotation, which helps to maintain soil fertility and reduce pests, and the use of natural fertilizers and pest control methods. Sustainable farmers also focus on conserving water and protecting biodiversity on their farms. They often prioritize local markets and aim to build strong relationships with their communities.
Sustainable agriculture offers many benefits. It produces healthier food, protects natural resources, and helps to mitigate the effects of climate change by sequestering carbon in the soil. It also supports the livelihoods of small-scale farmers and contributes to the resilience of food systems.
As the global population continues to grow, the transition to sustainable agriculture is more important than ever. It requires a shift in policies, investment in research and education, and a change in consumer behavior. By supporting sustainable agriculture, we can ensure a healthy and food-secure future for everyone.`,
    questions: [
      {
        id: 1,
        question: 'What is the focus of sustainable agriculture?',
        options: ['Producing food at any cost', 'Producing food while protecting the environment', 'Using as many chemicals as possible', 'Only growing one type of crop'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What is a key practice in sustainable agriculture?',
        options: ['Heavy use of pesticides', 'Crop rotation', 'Soil degradation', 'Water pollution'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'How does sustainable agriculture help the soil?',
        options: ['By destroying it', 'By maintaining fertility and reducing pests', 'By making it more acidic', 'By removing all nutrients'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What do sustainable farmers prioritize?',
        options: ['Global exports only', 'Local markets and community relationships', 'Using synthetic fertilizers', 'Large-scale industrial methods'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What is one benefit of sustainable agriculture for the environment?',
        options: ['It increases pollution.', 'It helps to mitigate climate change.', 'It uses more water.', 'It reduces biodiversity.'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'Industrial agriculture often relies on heavy use of ...',
        options: ['natural methods', 'chemicals', 'manual labor', 'rainwater'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'Sustainable agriculture contributes to the ... of food systems.',
        options: ['weakness', 'resilience', 'collapse', 'failure'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The transition to sustainable agriculture requires a change in ...',
        options: ['nothing', 'consumer behavior', 'only the weather', 'only the soil'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 31,
    title: 'The History of the Olympic Games',
    text: `The Olympic Games have a long and storied history, dating back to ancient Greece. The first recorded Olympic Games were held in 776 BC in Olympia, in honor of Zeus, the king of the Greek gods. These ancient games featured events such as running, wrestling, and chariot racing, and were held every four years.
The ancient Olympic Games continued for over a thousand years until they were suppressed by the Roman Emperor Theodosius I in 393 AD. It wasn't until the late 19th century that the games were revived. The modern Olympic Games were the brainchild of Pierre de Coubertin, a French educator who believed in the power of sport to promote peace and international understanding.
The first modern Olympic Games were held in Athens, Greece, in 1896. Since then, the games have grown significantly in size and scope, with thousands of athletes from around the world competing in a wide variety of summer and winter sports. The Olympic Games are now one of the most watched sporting events in the world, symbolizing international cooperation and the pursuit of excellence.
The Olympic motto, "Citius, Altius, Fortius" (Faster, Higher, Stronger), reflects the spirit of the games and the constant drive of athletes to push their limits. Despite challenges such as political boycotts and doping scandals, the Olympic Games remain a powerful symbol of unity and the human spirit.`,
    questions: [
      {
        id: 1,
        question: 'When were the first recorded Olympic Games held?',
        options: ['In 1896 AD', 'In 776 BC', 'In 393 AD', 'In 1900 AD'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'In whose honor were the ancient Olympic Games held?',
        options: ['Apollo', 'Zeus', 'Athena', 'Poseidon'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'Who was the driving force behind the modern Olympic Games?',
        options: ['Theodosius I', 'Pierre de Coubertin', 'Alexander the Great', 'Julius Caesar'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'Where were the first modern Olympic Games held?',
        options: ['Paris', 'Athens', 'London', 'Rome'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What does the Olympic motto "Citius, Altius, Fortius" mean?',
        options: ['Unity, Peace, Love', 'Faster, Higher, Stronger', 'Sport, Health, Life', 'Honor, Glory, Victory'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'How often were the ancient Olympic Games held?',
        options: ['Every year', 'Every four years', 'Every ten years', 'Every two years'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'The modern Olympic Games symbolize ...',
        options: ['war', 'international cooperation', 'isolation', 'only physical strength'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The games were suppressed in 393 AD by ...',
        options: ['Pierre de Coubertin', 'Theodosius I', 'Zeus', 'Athletes'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 32,
    title: 'The Benefits of Mindfulness and Meditation',
    text: `Mindfulness and meditation have gained widespread popularity in recent years as effective tools for improving mental and physical well-being. Mindfulness is the practice of being fully present and engaged in the current moment, without judgment. Meditation is a technique used to train the mind to achieve a state of calm and focused attention.
Research has shown that regular practice of mindfulness and meditation can reduce stress, anxiety, and depression. It helps individuals to develop a greater awareness of their thoughts and emotions, and to respond to them in a more balanced and healthy way. This can lead to improved emotional regulation and a greater sense of inner peace.
In addition to mental health benefits, mindfulness and meditation can also have positive effects on physical health. They have been shown to lower blood pressure, improve sleep quality, and boost the immune system. Some studies even suggest that regular meditation can lead to structural changes in the brain associated with memory, learning, and self-awareness.
Mindfulness can be practiced in many ways, from formal meditation sessions to simply being more mindful during daily activities like eating, walking, or listening. By incorporating mindfulness and meditation into their daily routines, individuals can enhance their overall quality of life and develop a more resilient and compassionate mind.`,
    questions: [
      {
        id: 1,
        question: 'What is mindfulness?',
        options: ['Thinking about the past', 'Being fully present in the current moment', 'Worrying about the future', 'Ignoring your emotions'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What is a common goal of meditation?',
        options: ['To become more stressed', 'To achieve a state of calm and focused attention', 'To forget everything', 'To sleep all day'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What is one mental health benefit of mindfulness?',
        options: ['Increased anxiety', 'Reduced stress and depression', 'More confusion', 'Less awareness'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'How can mindfulness affect physical health?',
        options: ['By raising blood pressure', 'By improving sleep quality', 'By weakening the immune system', 'By causing headaches'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'Some studies suggest meditation can lead to ... changes in the brain.',
        options: ['negative', 'structural', 'no', 'temporary'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'Mindfulness can be practiced during ...',
        options: ['only meditation sessions', 'daily activities like eating or walking', 'only when you are sad', 'only in a quiet room'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'Regular practice helps individuals respond to emotions in a ... way.',
        options: ['unhealthy', 'balanced and healthy', 'angry', 'fearful'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The text suggests that mindfulness enhances ...',
        options: ['only physical strength', 'overall quality of life', 'only memory', 'only career success'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 33,
    title: 'The Impact of AI on the Job Market',
    text: `The rapid advancement of Artificial Intelligence (AI) is having a profound impact on the global job market. While AI offers the potential for increased productivity and the creation of new types of jobs, it also raises significant concerns about job displacement and the need for workers to adapt to a changing landscape.
AI is increasingly being used to automate tasks that were previously performed by humans, particularly in fields like manufacturing, data entry, and customer service. This has led to fears that many jobs will be lost to machines. However, history has shown that while technology can displace certain jobs, it also creates new opportunities that were previously unimaginable.
The rise of AI is also changing the skills that are in demand. There is a growing need for workers with skills in areas like data science, machine learning, and AI development. Furthermore, "human" skills such as critical thinking, creativity, and emotional intelligence are becoming even more valuable, as they are difficult for AI to replicate.
To navigate the challenges of an AI-driven job market, it is essential for workers to engage in lifelong learning and to continuously update their skills. Governments and educational institutions also play a crucial role in providing training and support for workers to transition to new roles. By embracing the opportunities offered by AI and addressing its challenges, we can create a more productive and inclusive future of work.`,
    questions: [
      {
        id: 1,
        question: 'What is one concern about AI in the job market?',
        options: ['Increased productivity', 'Job displacement', 'Creation of new jobs', 'Better working conditions'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'Which fields are seeing more automation due to AI?',
        options: ['Only art', 'Manufacturing and data entry', 'Only sports', 'Only music'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What does history show about technology and jobs?',
        options: ['It only destroys jobs.', 'It displaces some jobs but creates new ones.', 'It has no effect on jobs.', 'It makes all jobs easier.'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What kind of skills are becoming more valuable due to AI?',
        options: ['Only manual skills', 'Critical thinking and creativity', 'Only typing skills', 'Only physical strength'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What is essential for workers in an AI-driven market?',
        options: ['To stop learning', 'To engage in lifelong learning', 'To ignore technology', 'To change careers every year'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'There is a growing need for workers with skills in ...',
        options: ['only farming', 'data science and machine learning', 'only cooking', 'only driving'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'Who plays a role in supporting workers during this transition?',
        options: ['Only the workers themselves', 'Governments and educational institutions', 'Only AI developers', 'Only large companies'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The text suggests that we should ... the opportunities offered by AI.',
        options: ['fear', 'embrace', 'ignore', 'reject'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 34,
    title: 'The Importance of Ocean Conservation',
    text: `The oceans cover more than 70% of the Earth's surface and are essential for the health of our planet. They regulate the climate, produce a significant portion of the oxygen we breathe, and provide a home to an incredible diversity of life. However, the oceans are currently facing a crisis due to human activities.
Pollution is one of the biggest threats to the oceans. Millions of tons of plastic waste enter the oceans every year, harming marine life and polluting the food chain. Chemical pollution from agriculture and industry also has devastating effects on marine ecosystems. Furthermore, overfishing is depleting fish stocks and disrupting the balance of the ocean's food web.
Climate change is another major threat, as rising ocean temperatures lead to coral bleaching and the loss of essential habitats. The acidification of the oceans, caused by the absorption of carbon dioxide from the atmosphere, also poses a significant risk to marine life, particularly organisms with shells or skeletons.
Protecting and conserving the oceans is a global responsibility. This includes reducing plastic waste, implementing sustainable fishing practices, and creating marine protected areas. It also requires a global effort to reduce greenhouse gas emissions and mitigate the effects of climate change. By protecting the oceans, we are ensuring a healthy and sustainable future for our planet and for all the species that depend on it.`,
    questions: [
      {
        id: 1,
        question: 'How much of the Earth\'s surface is covered by oceans?',
        options: ['50%', 'More than 70%', '30%', '90%'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What is one essential service provided by the oceans?',
        options: ['Producing oxygen', 'Providing fresh water for everyone', 'Building cities', 'Providing electricity to all'],
        correctAnswer: 0
      },
      {
        id: 3,
        question: 'What is a major threat to the oceans mentioned in the text?',
        options: ['Too many fish', 'Pollution and overfishing', 'Too much oxygen', 'Too many boats'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'How does plastic waste affect the oceans?',
        options: ['It makes the water cleaner.', 'It harms marine life.', 'It helps coral grow.', 'It has no effect.'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What causes ocean acidification?',
        options: ['Plastic waste', 'Absorption of carbon dioxide', 'Overfishing', 'Oil spills'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'Overfishing disrupts the balance of the ocean\'s ...',
        options: ['tides', 'food web', 'currents', 'depth'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'What is one way to protect the oceans mentioned?',
        options: ['Using more plastic', 'Creating marine protected areas', 'Increasing fishing', 'Ignoring climate change'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'Protecting the oceans is a ... responsibility.',
        options: ['local', 'global', 'minor', 'simple'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 35,
    title: 'The Evolution of Video Games',
    text: `Video games have come a long way since their humble beginnings in the early 1970s. What started as simple games with basic graphics, like Pong, has evolved into a massive global industry with sophisticated technology, immersive storytelling, and a wide variety of genres.
The 1980s saw the rise of home consoles like the Nintendo Entertainment System (NES), which brought video games into the living room and introduced iconic characters like Mario and Link. The 1990s saw the transition to 3D graphics and the development of more complex games, as well as the rise of PC gaming and the beginning of online multiplayer.
In the 21st century, video games have become even more advanced, with the development of high-definition graphics, virtual reality (VR), and augmented reality (AR). Mobile gaming has also exploded in popularity, making video games accessible to billions of people around the world. Today, video games are not just a form of entertainment; they are also used for education, training, and even as a professional sport (e-sports).
The future of video games promises to be even more exciting, with the continued development of AI, cloud gaming, and more immersive technologies. As video games continue to evolve, they will likely become an even more integral part of our culture and our daily lives.`,
    questions: [
      {
        id: 1,
        question: 'When did video games begin?',
        options: ['In the 1950s', 'In the early 1970s', 'In the 1990s', 'In the 2000s'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What was an early, simple video game mentioned?',
        options: ['Mario', 'Pong', 'Zelda', 'Fortnite'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What happened in the 1980s for video games?',
        options: ['The invention of VR', 'The rise of home consoles like the NES', 'The end of gaming', 'The development of 3D graphics'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What transition occurred in the 1990s?',
        options: ['To 3D graphics', 'To black and white graphics', 'To only mobile games', 'To no more games'],
        correctAnswer: 0
      },
      {
        id: 5,
        question: 'What has made video games accessible to billions of people?',
        options: ['Only high-end PCs', 'Mobile gaming', 'Only VR headsets', 'Only arcades'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'Video games are now used for ...',
        options: ['only entertainment', 'education and training', 'only children', 'nothing useful'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'What is "e-sports"?',
        options: ['Electronic shopping', 'Professional video game competition', 'A type of exercise', 'A new game console'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The future of video games involves the development of ...',
        options: ['older technology', 'AI and cloud gaming', 'only simple games', 'no more graphics'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 36,
    title: 'The History of the Printing Press',
    text: `The invention of the printing press in the mid-15th century by Johannes Gutenberg was one of the most significant events in human history. Before the printing press, books were copied by hand, a slow and expensive process that made them accessible only to the wealthy and the clergy.
Gutenberg's invention used movable type, which allowed for the mass production of books. This led to a dramatic increase in the availability of information and a rapid spread of ideas across Europe. The printing press played a crucial role in the Renaissance, the Reformation, and the Scientific Revolution.
The ability to produce books quickly and cheaply also led to an increase in literacy rates, as more people had access to written material. It allowed for the standardization of languages and the development of national identities. The printing press transformed the way knowledge was shared and preserved, laying the foundation for the modern information age.
Today, the legacy of the printing press lives on in the digital world. While we now use computers and the internet to share information, the fundamental principle of mass communication that Gutenberg pioneered remains the same. The printing press was a truly revolutionary invention that changed the course of history.`,
    questions: [
      {
        id: 1,
        question: 'Who invented the printing press?',
        options: ['Leonardo da Vinci', 'Johannes Gutenberg', 'Isaac Newton', 'Galileo Galilei'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'When was the printing press invented?',
        options: ['In the 12th century', 'In the mid-15th century', 'In the 18th century', 'In the 20th century'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'How were books produced before the printing press?',
        options: ['By machine', 'By hand', 'By magic', 'They didn\'t exist'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What was a major result of the printing press?',
        options: ['A decrease in books', 'A rapid spread of ideas', 'A decrease in literacy', 'Standardization of food'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'The printing press played a role in which historical period?',
        options: ['The Stone Age', 'The Renaissance', 'The Industrial Revolution', 'The Cold War'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'What happened to literacy rates after the invention of the printing press?',
        options: ['They stayed the same.', 'They increased.', 'They decreased.', 'They disappeared.'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'The printing press allowed for the mass production of ...',
        options: ['cars', 'books', 'clothes', 'food'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The fundamental principle of the printing press is ...',
        options: ['private talk', 'mass communication', 'secret writing', 'hand copying'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 37,
    title: 'The Benefits of Regular Exercise',
    text: `Regular exercise is essential for maintaining good health and well-being. It offers a wide range of benefits for both the body and the mind, and is one of the most important things you can do for your overall health.
Physical benefits of exercise include improved cardiovascular health, stronger muscles and bones, and better weight management. Regular physical activity can reduce the risk of chronic diseases such as heart disease, type 2 diabetes, and certain types of cancer. It also helps to improve flexibility, balance, and coordination.
Mental health benefits of exercise are equally important. Physical activity stimulates the release of endorphins, which are natural mood boosters. It can help to reduce stress, anxiety, and depression, and to improve sleep quality. Exercise also has cognitive benefits, such as improved memory and focus, and a reduced risk of age-related cognitive decline.
To reap the benefits of exercise, it is recommended to engage in at least 150 minutes of moderate-intensity aerobic activity or 75 minutes of vigorous-intensity activity per week, along with muscle-strengthening activities. Whether it's walking, swimming, cycling, or playing a sport, finding an activity you enjoy is key to making exercise a regular part of your life.`,
    questions: [
      {
        id: 1,
        question: 'What is one physical benefit of regular exercise?',
        options: ['Weaker bones', 'Improved cardiovascular health', 'Increased risk of disease', 'Poor balance'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'Exercise can reduce the risk of which chronic disease?',
        options: ['The common cold', 'Type 2 diabetes', 'Broken bones', 'Headaches'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What are endorphins?',
        options: ['A type of muscle', 'Natural mood boosters', 'A type of bone', 'A harmful chemical'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'How can exercise affect mental health?',
        options: ['By increasing stress', 'By reducing anxiety and depression', 'By causing bad dreams', 'By making you angry'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What is the recommended amount of moderate-intensity activity per week?',
        options: ['10 minutes', '150 minutes', '500 minutes', '1 hour'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'Exercise helps to improve ...',
        options: ['laziness', 'flexibility, balance, and coordination', 'fear', 'confusion'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'What is key to making exercise a regular part of your life?',
        options: ['Doing things you hate', 'Finding an activity you enjoy', 'Only exercising once a month', 'Only exercising when you are sick'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The text suggests that exercise is essential for ...',
        options: ['only athletes', 'maintaining good health and well-being', 'only young people', 'only losing weight'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 38,
    title: 'The Impact of E-commerce on Retail',
    text: `The rise of e-commerce has fundamentally changed the way we shop and has had a significant impact on the traditional retail industry. E-commerce, or online shopping, allows consumers to purchase products and services over the internet, offering convenience, a wider selection, and often lower prices.
One of the biggest impacts of e-commerce is the decline of traditional brick-and-mortar stores. Many retailers have struggled to compete with online giants like Amazon, leading to store closures and job losses in the retail sector. However, e-commerce has also created new opportunities for small businesses to reach a global audience and for the development of new logistics and delivery services.
E-commerce has also changed consumer behavior. Shoppers now expect fast and free shipping, easy returns, and personalized recommendations. They often research products online before making a purchase, either online or in-store. This has led to the rise of "omni-channel" retail, where businesses integrate their online and offline presence to provide a seamless shopping experience.
As technology continues to evolve, e-commerce is likely to become even more dominant. The development of mobile shopping, social commerce, and new technologies like augmented reality (AR) will further transform the retail landscape. While traditional retail faces challenges, those that can adapt and embrace the digital world will be better positioned for success.`,
    questions: [
      {
        id: 1,
        question: 'What is e-commerce?',
        options: ['Shopping in a physical store', 'Purchasing products over the internet', 'Trading goods for services', 'Selling things at a market'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What is one reason consumers prefer e-commerce?',
        options: ['It is more expensive.', 'Convenience and wider selection', 'It takes longer.', 'It is harder to find things.'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What has been a negative impact of e-commerce on traditional retail?',
        options: ['More stores opening', 'Decline of brick-and-mortar stores', 'Fewer online products', 'Lower shipping costs'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What do shoppers now expect from e-commerce?',
        options: ['Slow shipping', 'Fast and free shipping', 'No returns', 'Random products'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What is "omni-channel" retail?',
        options: ['Only selling online', 'Integrating online and offline presence', 'Only selling in stores', 'Selling on only one channel'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'E-commerce has allowed small businesses to reach a ... audience.',
        options: ['local only', 'global', 'smaller', 'secret'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'What technology is mentioned as a future trend in e-commerce?',
        options: ['The radio', 'Augmented reality (AR)', 'The telegraph', 'The typewriter'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The text suggests that retailers should ... the digital world.',
        options: ['ignore', 'embrace', 'fear', 'reject'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 39,
    title: 'The Importance of Mental Health Awareness',
    text: `Mental health awareness is crucial for creating a supportive and compassionate society. Mental health refers to our emotional, psychological, and social well-being, and it affects how we think, feel, and act. It also helps determine how we handle stress, relate to others, and make choices.
Despite its importance, mental health has long been surrounded by stigma and misunderstanding. Many people with mental health conditions face discrimination and are hesitant to seek help. Mental health awareness aims to challenge these stigmas, to educate the public about mental health, and to promote the importance of seeking support.
Raising awareness can lead to earlier diagnosis and treatment of mental health conditions, which can significantly improve outcomes. It also encourages open conversations about mental health, making it easier for people to share their experiences and to find support. Furthermore, mental health awareness in schools and workplaces can help to create more inclusive and supportive environments.
It is important to remember that mental health is just as important as physical health. By promoting mental health awareness and supporting those with mental health conditions, we can build a more resilient and compassionate society where everyone has the opportunity to thrive.`,
    questions: [
      {
        id: 1,
        question: 'What does mental health refer to?',
        options: ['Only physical strength', 'Emotional, psychological, and social well-being', 'Only intelligence', 'Only how much we sleep'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What has long surrounded mental health?',
        options: ['Understanding', 'Stigma and misunderstanding', 'Support', 'Clear information'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What is one goal of mental health awareness?',
        options: ['To increase discrimination', 'To challenge stigmas and educate the public', 'To stop people from seeking help', 'To ignore mental health'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What can raising awareness lead to?',
        options: ['Later diagnosis', 'Earlier diagnosis and treatment', 'No treatment', 'More stigma'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'Mental health is described as being ... physical health.',
        options: ['less important than', 'just as important as', 'more important than', 'unrelated to'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'Awareness in schools and workplaces helps create ... environments.',
        options: ['hostile', 'inclusive and supportive', 'competitive', 'noisy'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'What does mental health help determine?',
        options: ['Only our height', 'How we handle stress and relate to others', 'Only our eye color', 'Only our favorite food'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The text suggests that we should ... those with mental health conditions.',
        options: ['ignore', 'support', 'judge', 'fear'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 40,
    title: 'The Future of Artificial Intelligence',
    text: `The future of Artificial Intelligence (AI) holds both incredible promise and significant challenges. As AI technology continues to advance at a rapid pace, it is expected to transform almost every aspect of our lives, from the way we work and learn to the way we interact with the world around us.
One of the most exciting possibilities is the development of "Artificial General Intelligence" (AGI), which would be AI that can perform any intellectual task that a human can. This could lead to breakthroughs in science, medicine, and technology that are currently unimaginable. AI is also expected to play a crucial role in addressing global challenges such as climate change, poverty, and disease.
However, the rise of AI also raises important ethical and societal questions. These include concerns about the potential for AI to be used for malicious purposes, the impact on privacy and security, and the long-term implications for human agency. There are also ongoing debates about the need for regulation and the importance of ensuring that AI is developed and used in a way that is transparent, fair, and accountable.
To ensure a positive future for AI, it is essential for scientists, policymakers, and society as a whole to work together. This includes developing ethical guidelines, investing in research on AI safety and alignment, and fostering a public dialogue about the role of AI in our society. By navigating these challenges responsibly, we can harness the power of AI to create a better future for everyone.`,
    questions: [
      {
        id: 1,
        question: 'What is Artificial General Intelligence (AGI)?',
        options: ['AI that can only do one task', 'AI that can perform any intellectual task a human can', 'A type of robot', 'A new computer game'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What global challenge could AI help address?',
        options: ['Increasing pollution', 'Climate change, poverty, and disease', 'Making people lazier', 'Stopping education'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What is an ethical concern about the future of AI?',
        options: ['It will be too cheap.', 'Potential for malicious use and impact on privacy', 'It will be too slow.', 'It will use no electricity.'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What is needed to ensure a positive future for AI?',
        options: ['Ignoring the technology', 'Developing ethical guidelines and safety research', 'Only letting companies decide', 'Stopping all research'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'AI is expected to transform ... aspect of our lives.',
        options: ['no', 'almost every', 'only the gaming', 'only the cooking'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'There are ongoing debates about the need for ...',
        options: ['more pollution', 'regulation', 'less education', 'more war'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'AI should be developed in a way that is ...',
        options: ['secret and unfair', 'transparent, fair, and accountable', 'random and biased', 'only for profit'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The text suggests that we should ... the power of AI responsibly.',
        options: ['fear', 'harness', 'ignore', 'reject'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 41,
    title: 'The History of the Steam Engine',
    text: `The steam engine was one of the most important inventions of the Industrial Revolution, transforming the way goods were produced and transported. While early versions of steam-powered devices existed, it was James Watt's improvements in the late 18th century that made the steam engine a practical and efficient source of power.
Watt's steam engine was used to power machinery in factories, particularly in the textile industry, leading to a massive increase in production. It was also adapted for transportation, leading to the development of steam locomotives and steamships. This allowed for the faster and more reliable movement of people and goods over long distances.
The steam engine played a crucial role in the growth of cities and the expansion of global trade. It also had a significant impact on society, as it led to the rise of the factory system and the growth of the working class. The steam engine was a truly transformative invention that laid the foundation for the modern industrial world.
Today, while we have largely moved on to other sources of power, the legacy of the steam engine remains. It was a key driver of the technological and social changes that shaped the modern world, and its impact can still be felt in the way we live and work today.`,
    questions: [
      {
        id: 1,
        question: 'Who made significant improvements to the steam engine in the late 18th century?',
        options: ['Isaac Newton', 'James Watt', 'Thomas Edison', 'Alexander Graham Bell'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What was the steam engine used to power in factories?',
        options: ['Computers', 'Machinery', 'Lights', 'Telephones'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'The steam engine was adapted for transportation in the form of ...',
        options: ['cars and bicycles', 'steam locomotives and steamships', 'airplanes and helicopters', 'submarines and rockets'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What was a major result of the steam engine in production?',
        options: ['A decrease in production', 'A massive increase in production', 'No change in production', 'A decrease in factories'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'The steam engine played a role in the growth of ...',
        options: ['forests', 'cities and global trade', 'only small villages', 'only farming'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'What social change did the steam engine lead to?',
        options: ['The end of cities', 'The rise of the factory system', 'The end of trade', 'The end of technology'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'The steam engine is considered a ... invention.',
        options: ['unimportant', 'transformative', 'minor', 'useless'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The legacy of the steam engine is that it shaped the ... world.',
        options: ['ancient', 'modern industrial', 'prehistoric', 'future digital'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 42,
    title: 'The Benefits of Volunteering',
    text: `Volunteering is the act of giving one's time and skills to help others or to support a cause, without expecting any financial reward. It is a powerful way to make a positive impact in the community and offers numerous benefits for the volunteers themselves.
One of the most significant benefits of volunteering is the sense of fulfillment and purpose it provides. Helping others can boost self-esteem and provide a sense of accomplishment. It also allows individuals to connect with their communities and to build meaningful relationships with people from diverse backgrounds.
Volunteering can also be a valuable way to develop new skills and to gain experience. Many volunteer roles offer opportunities to learn things like leadership, communication, and teamwork. This can be particularly beneficial for young people or for those looking to change careers. Furthermore, volunteering can help to reduce stress and to improve overall mental well-being.
There are many different ways to volunteer, from working at a local food bank or animal shelter to mentoring a young person or participating in environmental conservation projects. By giving back to their communities, volunteers are not only helping others but are also enriching their own lives and contributing to a more compassionate and supportive society.`,
    questions: [
      {
        id: 1,
        question: 'What is volunteering?',
        options: ['Working for a high salary', 'Giving time and skills without financial reward', 'Only helping your own family', 'A type of paid internship'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What is one benefit of volunteering for the volunteer?',
        options: ['Increased stress', 'Sense of fulfillment and purpose', 'Lower self-esteem', 'Isolation'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What kind of skills can be developed through volunteering?',
        options: ['Only gaming skills', 'Leadership, communication, and teamwork', 'Only driving skills', 'Only cooking skills'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'How can volunteering affect mental well-being?',
        options: ['By increasing anxiety', 'By reducing stress and improving well-being', 'By causing depression', 'By making you more tired'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What is one example of a volunteer activity mentioned?',
        options: ['Working at a bank', 'Working at a local food bank or animal shelter', 'Shopping for yourself', 'Watching TV'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'Volunteering allows individuals to connect with their ...',
        options: ['only their friends', 'communities', 'only their pets', 'only their teachers'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'Volunteering is a way to make a ... impact.',
        options: ['negative', 'positive', 'minor', 'no'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The text suggests that volunteering enriches the ... of the volunteer.',
        options: ['bank account', 'own lives', 'only the career', 'only the social status'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 43,
    title: 'The Impact of Fast Fashion',
    text: `Fast fashion refers to the rapid production of inexpensive clothing by mass-market retailers in response to the latest trends. While it allows consumers to buy trendy clothes at low prices, it has a significant and often devastating impact on the environment and on the people who make the clothes.
The environmental impact of fast fashion is immense. The industry is a major consumer of water and is responsible for a significant portion of global carbon emissions. The use of synthetic fibers, which are made from fossil fuels, also contributes to pollution. Furthermore, the "throwaway" culture encouraged by fast fashion leads to massive amounts of textile waste in landfills.
The social impact of fast fashion is also a major concern. Many fast fashion brands rely on low-wage labor in developing countries, where workers often face poor working conditions and a lack of labor rights. The pressure to produce clothes quickly and cheaply can lead to exploitation and unsafe working environments.
To address the challenges of fast fashion, it is important for consumers to be more mindful of their purchases. This includes choosing higher-quality clothes that last longer, supporting ethical and sustainable brands, and recycling or donating old clothes. By making more conscious choices, we can help to reduce the negative impact of the fashion industry and promote a more sustainable and equitable future.`,
    questions: [
      {
        id: 1,
        question: 'What is fast fashion?',
        options: ['Slow production of expensive clothes', 'Rapid production of inexpensive, trendy clothing', 'Only selling vintage clothes', 'A type of high-end fashion'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What is one environmental impact of fast fashion?',
        options: ['It saves water.', 'It is a major consumer of water and emits carbon.', 'It reduces pollution.', 'It has no impact.'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What does the "throwaway" culture lead to?',
        options: ['Less waste', 'Massive amounts of textile waste in landfills', 'Better quality clothes', 'More recycling'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What is a social concern related to fast fashion?',
        options: ['High wages for all workers', 'Exploitation and poor working conditions', 'Excellent labor rights', 'Very safe environments'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'How can consumers help reduce the impact of fast fashion?',
        options: ['By buying more clothes', 'By choosing higher-quality clothes that last longer', 'By ignoring where clothes come from', 'By throwing away old clothes'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'Fast fashion brands often rely on ... labor.',
        options: ['high-wage', 'low-wage', 'only robot', 'only local'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'Synthetic fibers are often made from ...',
        options: ['plants', 'fossil fuels', 'recycled paper', 'only cotton'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The text suggests we should support ... brands.',
        options: ['only the cheapest', 'ethical and sustainable', 'only the most famous', 'any brand'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 44,
    title: 'The Importance of Financial Literacy',
    text: `Financial literacy is the ability to understand and effectively use various financial skills, including personal financial management, budgeting, and investing. It is an essential life skill that allows individuals to make informed decisions about their money and to achieve their financial goals.
One of the key components of financial literacy is budgeting. A budget is a plan for how you will spend and save your money. It helps you to track your income and expenses, to avoid overspending, and to save for the future. Understanding the difference between "needs" and "wants" is also a crucial part of financial literacy.
Financial literacy also involves understanding things like credit, debt, and interest. Knowing how to use credit responsibly and how to manage debt can prevent financial difficulties and help you to build a good credit score. Furthermore, financial literacy includes understanding the basics of investing, which can help you to grow your wealth over time.
Developing financial literacy skills is a lifelong process. It is important to start learning about money at a young age and to continue to educate yourself throughout your life. By being financially literate, you can gain more control over your financial future and reduce the stress and anxiety that often come with money problems.`,
    questions: [
      {
        id: 1,
        question: 'What is financial literacy?',
        options: ['The ability to speak many languages', 'The ability to understand and use financial skills', 'Only knowing how to spend money', 'Only being rich'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What is a budget?',
        options: ['A type of bank account', 'A plan for how to spend and save money', 'A way to borrow money', 'A type of investment'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What does budgeting help you avoid?',
        options: ['Saving money', 'Overspending', 'Tracking income', 'Planning for the future'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What is a crucial part of financial literacy mentioned?',
        options: ['Buying everything you want', 'Understanding the difference between needs and wants', 'Ignoring your debt', 'Never saving money'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'How can understanding investing help you?',
        options: ['By losing all your money', 'By helping you grow your wealth over time', 'By making you more confused', 'By increasing your debt'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'Financial literacy skills should be developed ...',
        options: ['only when you are old', 'as a lifelong process', 'only in one day', 'never'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'Being financially literate can help reduce ...',
        options: ['your income', 'stress and anxiety related to money', 'your savings', 'your knowledge'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'Knowing how to manage debt can prevent ...',
        options: ['financial difficulties', 'making money', 'buying a house', 'getting a job'],
        correctAnswer: 0
      }
    ]
  },
  {
    id: 45,
    title: 'The Evolution of the Smartphone',
    text: `The smartphone has become one of the most transformative technologies of the 21st century, changing the way we communicate, work, and interact with the world. What started as a simple device for making calls and sending texts has evolved into a powerful pocket-sized computer with an incredible range of capabilities.
The first smartphones appeared in the late 1990s and early 2000s, but it was the launch of the iPhone in 2007 that truly revolutionized the industry. The iPhone introduced a multi-touch interface and a mobile operating system that allowed for the development of a wide variety of apps. This led to the explosion of the "app economy" and changed the way we use our phones.
Today, smartphones are used for everything from social media and entertainment to banking, navigation, and even health monitoring. They have become an essential tool for both personal and professional life. The continued development of technology, such as 5G connectivity, AI integration, and foldable screens, promises to further enhance the capabilities of smartphones.
While smartphones offer many benefits, they also present challenges, such as concerns about privacy, security, and the impact of excessive screen time on mental health. However, the smartphone remains a powerful and indispensable tool that has fundamentally changed the modern world.`,
    questions: [
      {
        id: 1,
        question: 'When did the first smartphones appear?',
        options: ['In the 1950s', 'In the late 1990s and early 2000s', 'In the 1970s', 'In the 2010s'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'Which device truly revolutionized the industry in 2007?',
        options: ['The Nokia 3310', 'The iPhone', 'The Blackberry', 'The Motorola Razr'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What did the iPhone introduce that was revolutionary?',
        options: ['A physical keyboard', 'A multi-touch interface', 'A black and white screen', 'No internet access'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What has the development of apps led to?',
        options: ['The end of the internet', 'The explosion of the "app economy"', 'Fewer phone features', 'Less phone usage'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What is one future technology for smartphones mentioned?',
        options: ['The telegraph', '5G connectivity and AI integration', 'The floppy disk', 'The cassette tape'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'Smartphones are now used for ...',
        options: ['only making calls', 'everything from banking to health monitoring', 'only playing games', 'nothing useful'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'What is one challenge presented by smartphones?',
        options: ['They are too cheap.', 'Concerns about privacy and security', 'They are too slow.', 'They have no apps.'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The smartphone is described as a ... tool.',
        options: ['unimportant', 'indispensable', 'minor', 'useless'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 46,
    title: 'The History of the Internet',
    text: `The internet has revolutionized the way we live, work, and communicate, but its origins date back several decades. It began as a research project by the U.S. Department of Defense in the 1960s, known as ARPANET. The goal was to create a decentralized communication network that could withstand a nuclear attack.
In the 1970s and 1980s, researchers developed the protocols that would allow different networks to communicate with each other, leading to the birth of the internet as we know it today. However, it wasn't until the invention of the World Wide Web by Tim Berners-Lee in 1989 that the internet became accessible to the general public.
The 1990s saw the rapid growth of the internet, with the rise of web browsers, search engines, and the first e-commerce sites. The 21st century has seen the explosion of social media, mobile internet, and the "Internet of Things" (IoT). Today, the internet is an essential part of daily life for billions of people around the world.
The future of the internet promises to be even more transformative, with the continued development of high-speed connectivity, AI, and more immersive technologies. While the internet offers many benefits, it also presents challenges, such as concerns about privacy, security, and the digital divide. However, the internet remains a powerful and indispensable tool that has fundamentally changed the modern world.`,
    questions: [
      {
        id: 1,
        question: 'What was the original name of the internet research project?',
        options: ['The Web', 'ARPANET', 'Google', 'Facebook'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'Who invented the World Wide Web in 1989?',
        options: ['Bill Gates', 'Tim Berners-Lee', 'Steve Jobs', 'Mark Zuckerberg'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What was the original goal of ARPANET?',
        options: ['To sell products', 'To create a decentralized communication network', 'To play games', 'To share photos'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What happened in the 1990s for the internet?',
        options: ['It was invented.', 'It saw rapid growth with browsers and search engines.', 'It was shut down.', 'It became slower.'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What is a major challenge of the internet mentioned?',
        options: ['It is too fast.', 'Concerns about privacy and security', 'It is too cheap.', 'It has no information.'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'The internet is now used by ... of people.',
        options: ['hundreds', 'billions', 'only researchers', 'only soldiers'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'The protocols developed in the 1970s and 1980s allowed ...',
        options: ['only one computer to work', 'different networks to communicate', 'no communication', 'only local calls'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The internet is described as a ... tool.',
        options: ['unimportant', 'indispensable', 'minor', 'useless'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 47,
    title: 'The Benefits of Reading Books',
    text: `Reading books is one of the most rewarding and beneficial activities you can engage in. It offers a wide range of benefits for the mind, the spirit, and even physical health, and is a powerful tool for personal growth and lifelong learning.
One of the most significant benefits of reading is the expansion of knowledge and vocabulary. Books allow us to learn about different cultures, historical events, and complex ideas. They also expose us to a wide variety of words and sentence structures, which can improve our own communication skills.
Reading also has significant cognitive benefits. It challenges the brain to focus, to imagine, and to think critically. Research has shown that regular reading can improve memory and concentration, and can even reduce the risk of age-related cognitive decline. Furthermore, reading can be a powerful way to reduce stress and to improve overall mental well-being.
In addition to these benefits, reading can also foster empathy and understanding. By reading about the experiences of others, we can gain a deeper appreciation for different perspectives and a more compassionate worldview. Whether it's fiction or non-fiction, reading is a rewarding endeavor that can enrich our lives in countless ways.`,
    questions: [
      {
        id: 1,
        question: 'What is one benefit of reading mentioned in the text?',
        options: ['Reduced vocabulary', 'Expansion of knowledge and vocabulary', 'Less focus', 'More stress'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'How can reading affect communication skills?',
        options: ['By making them worse', 'By exposing us to different words and structures', 'By making us stop talking', 'By causing confusion'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What cognitive benefit does reading offer?',
        options: ['Improved memory and concentration', 'Memory loss', 'Less imagination', 'No critical thinking'],
        correctAnswer: 0
      },
      {
        id: 4,
        question: 'How can reading help with stress?',
        options: ['By increasing it', 'By being a powerful way to reduce it', 'By having no effect', 'By making you more worried'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What does reading foster according to the text?',
        options: ['Anger', 'Empathy and understanding', 'Isolation', 'Narrow-mindedness'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'Reading challenges the brain to ...',
        options: ['sleep', 'focus, imagine, and think critically', 'stop thinking', 'only look at pictures'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'Reading is described as a tool for ...',
        options: ['only children', 'personal growth and lifelong learning', 'only passing exams', 'wasting time'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The text suggests that reading can enrich our lives in ... ways.',
        options: ['no', 'countless', 'only boring', 'only expensive'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 48,
    title: 'The Impact of Remote Work',
    text: `The rise of remote work has fundamentally changed the way we work and has had a significant impact on both employees and employers. Remote work, or working from home, allows employees to perform their jobs from a location outside of a traditional office, offering flexibility and a better work-life balance.
One of the biggest benefits of remote work for employees is the elimination of the daily commute. This can save significant time and money, and can also reduce stress. Remote work also allows for a more flexible schedule, which can be particularly beneficial for those with family or other personal commitments.
For employers, remote work can lead to increased productivity and a wider talent pool. Many studies have shown that remote workers are often more productive than those in a traditional office, as they have fewer distractions and more control over their environment. Remote work also allows employers to hire the best talent from anywhere in the world, regardless of their location.
While remote work offers many benefits, it also presents challenges, such as concerns about isolation, communication, and the blurring of boundaries between work and personal life. However, the continued development of technology and the shift in workplace culture suggest that remote work is likely to remain a significant part of the future of work.`,
    questions: [
      {
        id: 1,
        question: 'What is remote work?',
        options: ['Working in a factory', 'Working from a location outside a traditional office', 'Only working on weekends', 'A type of manual labor'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What is one benefit of remote work for employees?',
        options: ['Longer commute', 'Elimination of the daily commute', 'More stress', 'Less flexibility'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'How can remote work affect productivity according to studies?',
        options: ['It decreases it.', 'It can lead to increased productivity.', 'It has no effect.', 'It makes everyone lazy.'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What does remote work allow employers to do?',
        options: ['Hire only local people', 'Hire the best talent from anywhere in the world', 'Close all their offices', 'Stop paying employees'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What is one challenge of remote work mentioned?',
        options: ['Too much social interaction', 'Concerns about isolation and communication', 'No flexibility', 'Too much commuting'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'Remote work allows for a better ...',
        options: ['salary only', 'work-life balance', 'commute', 'office chair'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'Remote workers often have ... distractions.',
        options: ['more', 'fewer', 'the same', 'only digital'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The text suggests that remote work is likely to remain a ... part of the future.',
        options: ['minor', 'significant', 'unimportant', 'temporary'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 49,
    title: 'The Importance of Cultural Diversity',
    text: `Cultural diversity is the variety of cultural or ethnic groups within a society. It is an essential part of a vibrant and inclusive community, and it offers numerous benefits for individuals and for society as a whole.
One of the most significant benefits of cultural diversity is the enrichment of our lives through exposure to different perspectives, traditions, and values. It allows us to learn from each other and to gain a deeper understanding of the world around us. This can lead to more creative and innovative solutions to problems, as diverse teams bring a wider range of ideas and experiences to the table.
Cultural diversity also fosters empathy and understanding. By interacting with people from different backgrounds, we can challenge our own biases and develop a more compassionate and open-minded worldview. This is essential for building a more peaceful and harmonious society where everyone feels valued and respected.
Promoting cultural diversity requires a commitment to inclusion and equity. This includes celebrating different cultures, protecting the rights of all individuals, and ensuring that everyone has equal opportunities to thrive. By embracing cultural diversity, we can build a stronger and more resilient society that is better equipped to face the challenges of the 21st century.`,
    questions: [
      {
        id: 1,
        question: 'What is cultural diversity?',
        options: ['Only one culture in a society', 'The variety of cultural or ethnic groups within a society', 'A type of food', 'A new language'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What is one benefit of cultural diversity mentioned?',
        options: ['Enrichment through different perspectives', 'More conflict', 'Less creativity', 'Narrow-mindedness'],
        correctAnswer: 0
      },
      {
        id: 3,
        question: 'How can diverse teams lead to better solutions?',
        options: ['By having fewer ideas', 'By bringing a wider range of ideas and experiences', 'By arguing more', 'By ignoring problems'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What does cultural diversity foster according to the text?',
        options: ['Anger', 'Empathy and understanding', 'Isolation', 'Bias'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What is essential for building a peaceful society?',
        options: ['Ignoring other cultures', 'Interacting with people from different backgrounds', 'Only helping your own group', 'Stopping all travel'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'Promoting cultural diversity requires a commitment to ...',
        options: ['exclusion', 'inclusion and equity', 'inequality', 'secrecy'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'By embracing diversity, we can build a ... society.',
        options: ['weaker', 'stronger and more resilient', 'more divided', 'more fearful'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The text suggests that cultural diversity is an ... part of a community.',
        options: ['unimportant', 'essential', 'optional', 'minor'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 50,
    title: 'The Future of Renewable Energy',
    text: `The transition to renewable energy is essential for addressing the global challenge of climate change and for ensuring a sustainable future for our planet. Renewable energy sources, such as solar, wind, and hydroelectric power, offer a clean and inexhaustible alternative to fossil fuels.
One of the most exciting developments is the rapid decline in the cost of renewable energy technologies. Solar and wind power are now the cheapest sources of new electricity in many parts of the world, making them increasingly competitive with fossil fuels. This has led to a massive increase in the deployment of renewable energy projects globally.
The future of renewable energy also involves the development of new technologies for energy storage and grid management. Batteries and other storage solutions are essential for balancing the intermittent nature of solar and wind power. Furthermore, the concept of "smart grids" is being explored, which use digital technology to optimize the distribution and consumption of energy.
While the transition to renewable energy offers many benefits, it also presents challenges, such as the need for significant investment in infrastructure and the need for supportive policies. However, the continued innovation in renewable energy is essential for creating a cleaner, healthier, and more sustainable future for everyone.`,
    questions: [
      {
        id: 1,
        question: 'Why is the transition to renewable energy essential?',
        options: ['To increase pollution', 'To address climate change and ensure a sustainable future', 'To make energy more expensive', 'To stop technology'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What are examples of renewable energy sources?',
        options: ['Coal and oil', 'Solar, wind, and hydroelectric power', 'Natural gas', 'Nuclear power only'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What has happened to the cost of renewable energy technologies?',
        options: ['It has increased.', 'It has rapidly declined.', 'It has stayed the same.', 'It is unknown.'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What are now the cheapest sources of new electricity in many places?',
        options: ['Coal and gas', 'Solar and wind power', 'Nuclear power', 'Oil'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What is essential for balancing the intermittent nature of solar and wind?',
        options: ['More fossil fuels', 'Energy storage solutions like batteries', 'Using less energy', 'Stopping the wind'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'What do "smart grids" use to optimize energy?',
        options: ['Old machinery', 'Digital technology', 'Manual switches', 'Only sunlight'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'What is one challenge for the transition to renewable energy?',
        options: ['It is too simple.', 'The need for significant investment in infrastructure', 'It is too cheap.', 'There is no technology.'],
        correctAnswer: 1
      },
      {
        id: 8,
        question: 'The future of renewable energy is essential for creating a ... future.',
        options: ['dirtier', 'cleaner, healthier, and more sustainable', 'more expensive', 'more difficult'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 51,
    title: 'Designer Babies',
    text: `Have you ever wished that you were taller? Or that your eyes were a different colour? These things are decided by our DNA before we're born so we can't change them. Or can we?
DNA is a code in every living cell of our bodies. Over 99% of the DNA of all humans is the same, but the tiny differences make us who we are. Before a baby is born, when it's still an embryo, its DNA already contains information about hair colour, future health and much more.
Scientists can look at the DNA of an embryo and see whether it is likely to have certain diseases when it grows up. At the moment, this is all they do. However, it's possible that in the future scientists could change the DNA to "delete" those diseases so that the person will never get sick. But if we start changing babies' DNA to stop certain diseases, what's to stop us changing other things, too? Some scientists think they can alter an unborn baby's DNA to make sure it grows up to be good at sport, or very clever, or even change the way it will look.
There is where the term "designer babies" comes from; it's the idea that we can choose what our babies will look like and what kind of abilities they will have. A lot of people think that this is wrong, and others are worried about the consequences of changing human DNA. After all, no one has ever done it before so it might create more problems than it solves.`,
    questions: [
      {
        id: 1,
        question: 'The best title to the passage is ...',
        options: ['Human Cells.', 'Future medicine.', 'Designer Babies.', 'Modifying DNA.'],
        correctAnswer: 2
      },
      {
        id: 2,
        question: 'How does the writer feel about altering human DNA?',
        options: ['excited', 'cautious', 'frightened', 'confused'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'We infer from the passage that the writer is ... designer babies.',
        options: ['against', 'pro', 'supporting', 'enthusiastic'],
        correctAnswer: 0
      },
      {
        id: 4,
        question: 'According to the passage, only ... make us who we are.',
        options: ['99%', '1%', '10%', '20%'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'The reason why we might not want a world with designer babies is ...',
        options: ['it might create more problems than it solves.', 'we will be all the same.', 'they will become super humans.', 'modifying the DNA is a new technology.'],
        correctAnswer: 0
      },
      {
        id: 6,
        question: 'People are worried about changing human DNA because ...',
        options: ['It might cost a lot of money.', 'The effects are unknown.', 'It might affect an unborn baby\'s abilities.', 'There are other problems to solve first.'],
        correctAnswer: 1
      },
      {
        id: 7,
        question: 'The writer\'s purpose in the passage is ...',
        options: ['encouraging people to have designer babies.', 'talking about a scientific development.', 'describing a scientific experiment.', 'warning the reader about designer babies.'],
        correctAnswer: 3
      },
      {
        id: 8,
        question: 'What can scientists currently do?',
        options: ['remove diseases from an embryo.', 'change a person\'s DNA to cure an illness.', 'change the DNA of unborn babies.', 'find the DNA that causes some diseases.'],
        correctAnswer: 3
      }
    ]
  },
  {
    id: 52,
    title: 'Technology',
    text: `Technology has revolutionized the way we live, work, and communicate. From the invention of the printing press to the development of the internet, technological advancements have consistently shaped human history. Today, we are in the midst of a digital revolution that is transforming every aspect of our lives.
    One of the most significant impacts of technology is in the field of communication. The internet and social media have made it possible to connect with people from all over the world in an instant. This has led to a more globalized world, where information and ideas can be shared freely and quickly.
    Technology has also had a profound impact on education. Online learning platforms and digital resources have made it easier for people to access education, regardless of their location or background. This has the potential to bridge the education gap and provide opportunities for everyone.
    However, technology also brings challenges. The digital divide, where some people have access to technology while others do not, can exacerbate existing inequalities. There are also concerns about the impact of technology on mental health, privacy, and security.
    As we continue to embrace technological advancements, it is important to be mindful of these challenges and to work towards a future where technology is used to benefit everyone.`,
    questions: [
      {
        id: 1,
        question: 'What has revolutionized the way we live, work, and communicate?',
        options: ['Nature', 'Technology', 'Politics', 'Art'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What has made it possible to connect with people from all over the world in an instant?',
        options: ['The printing press', 'The internet and social media', 'Television', 'Radio'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What is a significant impact of technology on education?',
        options: ['It makes education harder.', 'It has no impact.', 'It makes it easier to access education.', 'It is only for the rich.'],
        correctAnswer: 2
      },
      {
        id: 4,
        question: 'What is the "digital divide"?',
        options: ['A type of computer.', 'Access to technology for everyone.', 'Inequality in access to technology.', 'A new software program.'],
        correctAnswer: 2
      },
      {
        id: 5,
        question: 'What are some concerns about technology mentioned in the text?',
        options: ['Mental health, privacy, and security.', 'It is too fast.', 'It is too expensive.', 'It is not useful.'],
        correctAnswer: 0
      },
      {
        id: 6,
        question: 'What is the author\'s conclusion about technology?',
        options: ['It should be stopped.', 'It should be used to benefit everyone.', 'It is only for work.', 'It is not important.'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 53,
    title: 'Recycling',
    text: `Recycling is the process of converting waste materials into new materials and objects. It is an important part of waste management and helps to conserve natural resources, save energy, and reduce pollution.
    Recycling can be done for a wide range of materials, including paper, plastic, glass, and metal. When we recycle, we reduce the amount of waste that ends up in landfills and incinerators. This helps to protect the environment and reduce the impact of waste on our planet.
    Recycling also has economic benefits. It can create jobs in the recycling industry and reduce the cost of producing new materials. Many companies are now incorporating recycled materials into their products, which helps to reduce their environmental footprint.
    However, recycling is not a perfect solution. It still requires energy and resources to collect, transport, and process waste materials. It is also important to reduce the amount of waste we produce in the first place, by choosing products with less packaging and avoiding single-use items.
    As we continue to face the challenges of waste management, recycling will play an increasingly important role in creating a more sustainable future.`,
    questions: [
      {
        id: 1,
        question: 'What is recycling?',
        options: ['The process of burning waste.', 'The process of converting waste materials into new materials.', 'The process of burying waste.', 'The process of creating more waste.'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What are some materials that can be recycled?',
        options: ['Only paper.', 'Paper, plastic, glass, and metal.', 'Only plastic.', 'Only glass.'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What is a benefit of recycling?',
        options: ['It creates more waste.', 'It conserves natural resources.', 'It is very expensive.', 'It uses more energy.'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What is an economic benefit of recycling?',
        options: ['It creates jobs.', 'It costs more money.', 'It uses more resources.', 'It is not beneficial.'],
        correctAnswer: 0
      },
      {
        id: 5,
        question: 'What is an important part of waste management?',
        options: ['Burning waste.', 'Recycling.', 'Burying waste.', 'Creating more waste.'],
        correctAnswer: 1
      },
      {
        id: 6,
        question: 'What should we do in addition to recycling?',
        options: ['Produce more waste.', 'Reduce the amount of waste we produce.', 'Use more packaging.', 'Use more single-use items.'],
        correctAnswer: 1
      }
    ]
  },
  {
    id: 54,
    title: 'Lifelong Learning',
    text: `Lifelong learning is the ongoing, self-motivated pursuit of knowledge for either personal or professional reasons. It is not just about formal education, but about learning throughout our lives, from a variety of sources and in a variety of ways.
    In today's rapidly changing world, lifelong learning is more important than ever. New technologies, changing job markets, and evolving social and economic landscapes require us to constantly update our skills and knowledge. Lifelong learning allows us to stay relevant, adapt to new challenges, and seize new opportunities.
    Lifelong learning also has many personal benefits. It can enhance our cognitive abilities, improve our mental health, and increase our overall sense of well-being. It can also help us to develop new interests, broaden our perspectives, and connect with others who share our passions.
    There are many ways to engage in lifelong learning. We can take online courses, attend workshops, read books, participate in community activities, or simply learn from our daily experiences. The key is to be curious, open-minded, and committed to continuous growth.
    As we look to the future, lifelong learning will be a key factor in our success and happiness. By embracing a mindset of continuous learning, we can unlock our full potential and lead more fulfilling lives.`,
    questions: [
      {
        id: 1,
        question: 'What is lifelong learning?',
        options: ['Only formal education.', 'The ongoing, self-motivated pursuit of knowledge.', 'Learning only in school.', 'Learning only for work.'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'Why is lifelong learning important today?',
        options: ['Because of new technologies and changing job markets.', 'Because it is easy.', 'Because it is required by law.', 'Because it is free.'],
        correctAnswer: 0
      },
      {
        id: 3,
        question: 'What is a personal benefit of lifelong learning?',
        options: ['It is expensive.', 'It enhances cognitive abilities.', 'It is only for young people.', 'It is not beneficial.'],
        correctAnswer: 1
      },
      {
        id: 4,
        question: 'What are some ways to engage in lifelong learning?',
        options: ['Only reading books.', 'Taking online courses, attending workshops, and reading books.', 'Only attending workshops.', 'Only learning from daily experiences.'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'What is the key to lifelong learning?',
        options: ['Being curious and open-minded.', 'Being closed-minded.', 'Not being committed.', 'Not being curious.'],
        correctAnswer: 0
      },
      {
        id: 6,
        question: 'What will lifelong learning be a key factor in?',
        options: ['Our success and happiness.', 'Our failure.', 'Our unhappiness.', 'Our lack of success.'],
        correctAnswer: 0
      }
    ]
  },
  {
    id: 55,
    title: 'Brainstorming',
    text: `Brainstorming is a creative problem-solving technique that involves generating a large number of ideas in a short period of time. It is often used in group settings to encourage collaboration and innovation.
    The key to successful brainstorming is to create an environment where all ideas are welcomed and evaluated without judgment. This allows participants to feel comfortable sharing even the most unconventional or "crazy" ideas, which can often lead to the most creative solutions.
    There are several techniques that can be used to facilitate brainstorming, such as mind mapping, brainwriting, and role-playing. These techniques can help to structure the process and ensure that everyone has an opportunity to contribute.
    After the brainstorming session, the ideas are then evaluated and refined to identify the most promising ones. This process can help to turn creative ideas into practical solutions.
    Brainstorming is a valuable tool for any team that wants to foster innovation, solve complex problems, and achieve better results. By encouraging open communication and creative thinking, it can help teams to reach their full potential.`,
    questions: [
      {
        id: 1,
        question: 'What is brainstorming?',
        options: ['A way to criticize ideas.', 'A creative problem-solving technique.', 'A way to stop innovation.', 'A way to work alone.'],
        correctAnswer: 1
      },
      {
        id: 2,
        question: 'What is the key to successful brainstorming?',
        options: ['Judging ideas harshly.', 'Welcoming all ideas without judgment.', 'Only sharing conventional ideas.', 'Not sharing any ideas.'],
        correctAnswer: 1
      },
      {
        id: 3,
        question: 'What is a technique used to facilitate brainstorming?',
        options: ['Mind mapping.', 'Criticizing.', 'Ignoring.', 'Working alone.'],
        correctAnswer: 0
      },
      {
        id: 4,
        question: 'What happens after the brainstorming session?',
        options: ['Ideas are ignored.', 'Ideas are evaluated and refined.', 'Ideas are forgotten.', 'Ideas are destroyed.'],
        correctAnswer: 1
      },
      {
        id: 5,
        question: 'Why is brainstorming a valuable tool?',
        options: ['It fosters innovation.', 'It is not valuable.', 'It is only for large teams.', 'It is only for small problems.'],
        correctAnswer: 0
      },
      {
        id: 6,
        question: 'What does brainstorming encourage?',
        options: ['Open communication and creative thinking.', 'Closed communication.', 'Criticism.', 'Working alone.'],
        correctAnswer: 0
      }
    ]
  },
  {
    id: 56,
    title: 'Artificial Intelligence',
    text: `Artificial Intelligence (AI) is a branch of computer science that aims to create machines capable of performing tasks that typically require human intelligence, such as learning, problem-solving, and decision-making. AI has the potential to revolutionize many industries, from healthcare and finance to transportation and entertainment.
    One of the key drivers of AI is machine learning, which allows computers to learn from data and improve their performance over time. This has led to significant advancements in areas like natural language processing, computer vision, and robotics.
    However, the rapid development of AI also raises ethical and societal concerns. Issues like bias in algorithms, job displacement, and the potential for misuse of AI technologies need to be carefully addressed.
    As we continue to develop and deploy AI, it is important to ensure that these technologies are used in a responsible and ethical manner, and that their benefits are shared widely.`,
    questions: [
      { id: 1, question: 'What is AI?', options: ['A branch of computer science.', 'A type of robot.', 'A new internet.', 'A type of software.'], correctAnswer: 0 },
      { id: 2, question: 'What is machine learning?', options: ['A way to learn from data.', 'A way to build robots.', 'A way to make money.', 'A way to fix computers.'], correctAnswer: 0 },
      { id: 3, question: 'What are some concerns about AI?', options: ['Bias, job displacement, and misuse.', 'It is too slow.', 'It is too expensive.', 'It is not useful.'], correctAnswer: 0 },
      { id: 4, question: 'What is important when developing AI?', options: ['Responsible and ethical use.', 'Making it as fast as possible.', 'Making it as cheap as possible.', 'Making it as complex as possible.'], correctAnswer: 0 }
    ]
  },
  {
    id: 57,
    title: 'Climate Change',
    text: `Climate change refers to long-term shifts in temperatures and weather patterns. While these shifts can be natural, human activities have been the main driver of climate change since the 1800s, primarily due to the burning of fossil fuels like coal, oil, and gas.
    Burning fossil fuels generates greenhouse gas emissions that act like a blanket wrapped around the Earth, trapping the sun’s heat and raising temperatures. Examples of greenhouse gas emissions that are causing climate change include carbon dioxide and methane.
    The consequences of climate change now include, among others, intense droughts, water scarcity, severe fires, rising sea levels, flooding, melting polar ice, catastrophic storms, and declining biodiversity.
    Addressing climate change requires a global effort to reduce greenhouse gas emissions, transition to renewable energy sources, and adapt to the impacts that are already occurring.`,
    questions: [
      { id: 1, question: 'What is the main driver of climate change since the 1800s?', options: ['Natural shifts.', 'Human activities.', 'Volcanic eruptions.', 'Solar activity.'], correctAnswer: 1 },
      { id: 2, question: 'What do greenhouse gas emissions do?', options: ['Cool the Earth.', 'Trap the sun\'s heat.', 'Create oxygen.', 'Reduce pollution.'], correctAnswer: 1 },
      { id: 3, question: 'What is a consequence of climate change?', options: ['More forests.', 'Intense droughts.', 'Cleaner air.', 'More biodiversity.'], correctAnswer: 1 },
      { id: 4, question: 'What is required to address climate change?', options: ['A global effort.', 'Doing nothing.', 'Burning more fossil fuels.', 'Ignoring the problem.'], correctAnswer: 0 }
    ]
  },
  {
    id: 58,
    title: 'The Importance of Sleep',
    text: `Sleep is a fundamental aspect of our health and well-being, yet many people do not get enough of it. Sleep is not just a time when our bodies rest; it is a time when our brains are actively processing information, consolidating memories, and repairing tissues.
    Getting enough quality sleep is essential for physical health, mental clarity, and emotional stability. It can improve our immune system, boost our energy levels, and enhance our cognitive functions like attention, memory, and problem-solving.
    Conversely, sleep deprivation can have serious consequences, including increased risk of chronic diseases, impaired cognitive performance, and mood disorders.
    To improve sleep quality, it is important to establish a consistent sleep schedule, create a comfortable sleep environment, and avoid screens before bedtime.`,
    questions: [
      { id: 1, question: 'What happens during sleep?', options: ['The body rests.', 'The brain processes information.', 'Tissues are repaired.', 'All of the above.'], correctAnswer: 3 },
      { id: 2, question: 'What is a benefit of enough sleep?', options: ['Improved immune system.', 'Boosted energy levels.', 'Enhanced cognitive functions.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What is a consequence of sleep deprivation?', options: ['Increased risk of chronic diseases.', 'Impaired cognitive performance.', 'Mood disorders.', 'All of the above.'], correctAnswer: 3 },
      { id: 4, question: 'How can you improve sleep quality?', options: ['Consistent sleep schedule.', 'Comfortable sleep environment.', 'Avoid screens before bedtime.', 'All of the above.'], correctAnswer: 3 }
    ]
  },
  {
    id: 59,
    title: 'Healthy Eating',
    text: `Healthy eating is essential for maintaining good health and preventing chronic diseases. A healthy diet includes a variety of nutrient-dense foods, such as fruits, vegetables, whole grains, lean proteins, and healthy fats.
    Eating a balanced diet provides the body with the energy it needs to function properly and supports the immune system. It can also help to maintain a healthy weight and reduce the risk of conditions like heart disease, diabetes, and obesity.
    In addition to what we eat, it is also important to consider how we eat. Mindful eating, which involves paying attention to our food and eating slowly, can help us to enjoy our meals more and prevent overeating.
    By making healthy food choices and developing good eating habits, we can improve our overall well-being and lead a healthier life.`,
    questions: [
      { id: 1, question: 'What does a healthy diet include?', options: ['Only fruits.', 'A variety of nutrient-dense foods.', 'Only meat.', 'Only junk food.'], correctAnswer: 1 },
      { id: 2, question: 'What is a benefit of a balanced diet?', options: ['Provides energy.', 'Supports the immune system.', 'Reduces risk of chronic diseases.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What is mindful eating?', options: ['Eating very fast.', 'Paying attention to food.', 'Not eating at all.', 'Eating only junk food.'], correctAnswer: 1 },
      { id: 4, question: 'What can healthy food choices improve?', options: ['Overall well-being.', 'Nothing.', 'Only weight.', 'Only energy.'], correctAnswer: 0 }
    ]
  },
  {
    id: 60,
    title: 'Time Management',
    text: `Time management is the process of planning and exercising conscious control of time spent on specific activities, especially to increase effectiveness, efficiency, or productivity. It involves a set of skills, tools, and techniques used to manage time when accomplishing specific tasks, projects, and goals.
    Effective time management can help to reduce stress, improve work-life balance, and increase productivity. It allows us to prioritize tasks, set achievable goals, and make the most of our available time.
    Some common time management techniques include creating to-do lists, setting deadlines, and breaking down large tasks into smaller, more manageable steps.
    By mastering time management, we can achieve more in less time and lead a more balanced and fulfilling life.`,
    questions: [
      { id: 1, question: 'What is time management?', options: ['Planning and controlling time.', 'Wasting time.', 'Not doing tasks.', 'Only for work.'], correctAnswer: 0 },
      { id: 2, question: 'What is a benefit of effective time management?', options: ['Reduced stress.', 'Improved work-life balance.', 'Increased productivity.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What is a time management technique?', options: ['Creating to-do lists.', 'Setting deadlines.', 'Breaking down tasks.', 'All of the above.'], correctAnswer: 3 },
      { id: 4, question: 'What can mastering time management help us achieve?', options: ['Achieve more in less time.', 'Less balance.', 'More stress.', 'Nothing.'], correctAnswer: 0 }
    ]
  },
  {
    id: 61,
    title: 'The Water Cycle',
    text: `The water cycle is the continuous movement of water on, above, and below the surface of the Earth. It is driven by the sun's energy and involves processes such as evaporation, condensation, precipitation, and collection.
    Evaporation occurs when the sun heats up water in oceans, lakes, and rivers, turning it into water vapor. Condensation happens when water vapor cools down and forms clouds. Precipitation occurs when water falls from clouds as rain, snow, or hail. Finally, collection is when water gathers in oceans, rivers, and lakes.
    The water cycle is essential for life on Earth, as it distributes water across the planet and supports ecosystems. It also plays a key role in regulating the Earth's temperature.`,
    questions: [
      { id: 1, question: 'What drives the water cycle?', options: ['The moon', 'The sun', 'The wind', 'The earth'], correctAnswer: 1 },
      { id: 2, question: 'What is evaporation?', options: ['Water turning into vapor', 'Water falling as rain', 'Water forming clouds', 'Water gathering'], correctAnswer: 0 },
      { id: 3, question: 'What is condensation?', options: ['Water turning into vapor', 'Water falling as rain', 'Water vapor forming clouds', 'Water gathering'], correctAnswer: 2 },
      { id: 4, question: 'Why is the water cycle essential?', options: ['It distributes water', 'It supports ecosystems', 'It regulates temperature', 'All of the above'], correctAnswer: 3 }
    ]
  },
  {
    id: 62,
    title: 'Photosynthesis',
    text: `Photosynthesis is the process by which green plants, algae, and some bacteria convert light energy into chemical energy. This process takes place primarily in the leaves of plants, using sunlight, water, and carbon dioxide to produce glucose and oxygen.
    Glucose is a type of sugar that provides energy for the plant to grow and develop. Oxygen is released into the atmosphere as a byproduct, which is essential for the survival of most living organisms on Earth.
    Photosynthesis is fundamental to life on Earth, as it is the primary source of organic matter for most ecosystems and the main source of oxygen in the atmosphere.`,
    questions: [
      { id: 1, question: 'What is photosynthesis?', options: ['Converting light to chemical energy', 'Converting water to sugar', 'Converting oxygen to CO2', 'Converting energy to light'], correctAnswer: 0 },
      { id: 2, question: 'Where does photosynthesis primarily take place?', options: ['In the roots', 'In the leaves', 'In the stem', 'In the flowers'], correctAnswer: 1 },
      { id: 3, question: 'What is produced during photosynthesis?', options: ['Glucose and oxygen', 'Carbon dioxide and water', 'Light and heat', 'Soil and minerals'], correctAnswer: 0 },
      { id: 4, question: 'Why is photosynthesis fundamental to life?', options: ['It produces energy', 'It produces oxygen', 'It is the primary source of organic matter', 'All of the above'], correctAnswer: 3 }
    ]
  },
  {
    id: 63,
    title: 'The Solar System',
    text: `The solar system consists of the Sun and the objects that orbit it, including eight planets, their moons, and numerous smaller bodies like asteroids and comets. The Sun is at the center of the solar system and provides the energy that sustains life on Earth.
    The eight planets are Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune. They are divided into inner planets (terrestrial) and outer planets (gas giants).
    The solar system is part of the Milky Way galaxy, which contains billions of stars and other celestial bodies. Exploring the solar system has been a major goal of space exploration, helping us to understand our place in the universe.`,
    questions: [
      { id: 1, question: 'What is at the center of the solar system?', options: ['The Earth', 'The Sun', 'Jupiter', 'The Moon'], correctAnswer: 1 },
      { id: 2, question: 'How many planets are in the solar system?', options: ['Seven', 'Eight', 'Nine', 'Ten'], correctAnswer: 1 },
      { id: 3, question: 'What are the outer planets called?', options: ['Terrestrial', 'Gas giants', 'Rocky', 'Small'], correctAnswer: 1 },
      { id: 4, question: 'What galaxy is the solar system part of?', options: ['Andromeda', 'Milky Way', 'Triangulum', 'Whirlpool'], correctAnswer: 1 }
    ]
  },
  {
    id: 64,
    title: 'The Human Heart',
    text: `The human heart is a muscular organ that pumps blood throughout the body, supplying oxygen and nutrients to tissues and removing waste products. It is divided into four chambers: two atria and two ventricles.
    The heart's rhythm is controlled by an electrical system that ensures it beats in a coordinated manner. A healthy heart is essential for overall health and is maintained through regular exercise, a balanced diet, and avoiding harmful habits like smoking.
    Heart disease is a leading cause of death worldwide, making it important to understand how to maintain heart health and recognize the signs of heart problems.`,
    questions: [
      { id: 1, question: 'What is the function of the heart?', options: ['Pumping blood', 'Digesting food', 'Breathing', 'Thinking'], correctAnswer: 0 },
      { id: 2, question: 'How many chambers does the heart have?', options: ['Two', 'Three', 'Four', 'Five'], correctAnswer: 2 },
      { id: 3, question: 'What controls the heart\'s rhythm?', options: ['The brain', 'An electrical system', 'The lungs', 'The stomach'], correctAnswer: 1 },
      { id: 4, question: 'How can you maintain heart health?', options: ['Regular exercise', 'Balanced diet', 'Avoiding smoking', 'All of the above'], correctAnswer: 3 }
    ]
  },
  {
    id: 65,
    title: 'The History of Writing',
    text: `Writing is one of the most important inventions in human history, allowing us to record information, communicate across time and space, and preserve knowledge for future generations. The earliest forms of writing date back to ancient civilizations like Mesopotamia and Egypt.
    Over time, writing systems evolved from pictographs and ideographs to alphabets and phonetic systems. The invention of the printing press in the 15th century revolutionized the spread of information, making books and knowledge more accessible to the public.
    Today, digital technology has further transformed writing, making it easier than ever to create, share, and store information. Writing continues to be a fundamental skill for education, communication, and personal expression.`,
    questions: [
      { id: 1, question: 'What is the importance of writing?', options: ['Recording information', 'Communicating across time', 'Preserving knowledge', 'All of the above'], correctAnswer: 3 },
      { id: 2, question: 'Where did the earliest forms of writing date back to?', options: ['Europe', 'Mesopotamia and Egypt', 'America', 'Asia'], correctAnswer: 1 },
      { id: 3, question: 'What revolutionized the spread of information in the 15th century?', options: ['The internet', 'The printing press', 'The computer', 'The telephone'], correctAnswer: 1 },
      { id: 4, question: 'What has transformed writing today?', options: ['Digital technology', 'The printing press', 'Pictographs', 'Alphabets'], correctAnswer: 0 }
    ]
  },
  {
    id: 66,
    title: 'The Importance of Trees',
    text: `Trees are essential for life on Earth. They provide oxygen, absorb carbon dioxide, support biodiversity, and help to regulate the climate. Trees also provide habitats for countless species and are vital for the health of our ecosystems.
    In addition to their environmental benefits, trees have economic and social value. They provide timber, food, and medicine, and they can improve the quality of life in urban areas by providing shade, reducing noise, and beautifying the landscape.
    Protecting and planting trees is crucial for ensuring a sustainable future and addressing the challenges of climate change and environmental degradation.`,
    questions: [
      { id: 1, question: 'What do trees provide?', options: ['Oxygen', 'Carbon dioxide', 'Nothing', 'Pollution'], correctAnswer: 0 },
      { id: 2, question: 'What do trees support?', options: ['Biodiversity', 'Pollution', 'Climate change', 'Nothing'], correctAnswer: 0 },
      { id: 3, question: 'What is an economic value of trees?', options: ['They provide timber', 'They provide food', 'They provide medicine', 'All of the above'], correctAnswer: 3 },
      { id: 4, question: 'Why is protecting trees crucial?', options: ['For a sustainable future', 'To address climate change', 'To prevent environmental degradation', 'All of the above'], correctAnswer: 3 }
    ]
  },
  {
    id: 67,
    title: 'The Water Crisis',
    text: `The water crisis is a global challenge that affects millions of people around the world. It refers to the lack of access to clean and safe drinking water, as well as the scarcity of water for agriculture and industry.
    The causes of the water crisis include population growth, climate change, pollution, and inefficient water management. These factors are putting increasing pressure on our water resources and threatening the health and well-being of communities.
    Addressing the water crisis requires a combination of solutions, including improving water infrastructure, promoting water conservation, and implementing sustainable water management practices. It is a critical issue that demands urgent global action.`,
    questions: [
      { id: 1, question: 'What is the water crisis?', options: ['Lack of access to clean water', 'Too much water', 'Water is too cheap', 'Nothing'], correctAnswer: 0 },
      { id: 2, question: 'What are the causes of the water crisis?', options: ['Population growth', 'Climate change', 'Pollution', 'All of the above'], correctAnswer: 3 },
      { id: 3, question: 'What is required to address the water crisis?', options: ['Improving infrastructure', 'Promoting conservation', 'Sustainable management', 'All of the above'], correctAnswer: 3 },
      { id: 4, question: 'Is the water crisis a critical issue?', options: ['Yes', 'No', 'Maybe', 'It depends'], correctAnswer: 0 }
    ]
  },
  {
    id: 68,
    title: 'The Benefits of Exercise',
    text: `Exercise is essential for physical and mental health. It can improve cardiovascular health, strengthen muscles and bones, boost energy levels, and enhance cognitive functions. Exercise also has significant mental health benefits, such as reducing stress, anxiety, and depression.
    Regular physical activity is recommended for all ages, as it can prevent chronic diseases and improve overall quality of life. Whether it's walking, running, swimming, or playing sports, finding an activity you enjoy is key to staying active.
    By making exercise a part of our daily routine, we can lead healthier, happier, and more fulfilling lives.`,
    questions: [
      { id: 1, question: 'What are the benefits of exercise?', options: ['Physical health', 'Mental health', 'Boosted energy', 'All of the above'], correctAnswer: 3 },
      { id: 2, question: 'What can exercise prevent?', options: ['Chronic diseases', 'Nothing', 'Happiness', 'Health'], correctAnswer: 0 },
      { id: 3, question: 'Who is regular physical activity recommended for?', options: ['Only young people', 'All ages', 'Only athletes', 'Only old people'], correctAnswer: 1 },
      { id: 4, question: 'What is key to staying active?', options: ['Finding an activity you enjoy', 'Forcing yourself', 'Doing nothing', 'Only running'], correctAnswer: 0 }
    ]
  },
  {
    id: 69,
    title: 'The Power of Reading',
    text: `Reading is a powerful tool for learning, personal growth, and entertainment. It allows us to explore new ideas, gain knowledge, and experience different perspectives. Reading can also improve our vocabulary, communication skills, and cognitive abilities.
    Whether it's books, articles, or online content, reading regularly can help us to stay informed and broaden our horizons. It can also be a great way to relax and reduce stress.
    By making reading a habit, we can enhance our understanding of the world and enrich our lives in countless ways.`,
    questions: [
      { id: 1, question: 'What is reading a powerful tool for?', options: ['Learning', 'Personal growth', 'Entertainment', 'All of the above'], correctAnswer: 3 },
      { id: 2, question: 'What can reading improve?', options: ['Vocabulary', 'Communication skills', 'Cognitive abilities', 'All of the above'], correctAnswer: 3 },
      { id: 3, question: 'What can reading help us to do?', options: ['Stay informed', 'Broaden our horizons', 'Relax', 'All of the above'], correctAnswer: 3 },
      { id: 4, question: 'What can reading enrich?', options: ['Our lives', 'Nothing', 'Our stress', 'Our ignorance'], correctAnswer: 0 }
    ]
  },
  {
    id: 70,
    title: 'The Importance of Art',
    text: `Art is a fundamental part of human culture and expression. It allows us to communicate ideas, emotions, and experiences in ways that words cannot. Art can be found in many forms, including painting, sculpture, music, literature, and film.
    Art has the power to inspire, provoke thought, and foster empathy. It can also be a way to understand ourselves and the world around us. Art is not just for artists; it is for everyone, and it can enrich our lives in many ways.
    By supporting and engaging with art, we can celebrate human creativity and contribute to a more vibrant and diverse society.`,
    questions: [
      { id: 1, question: 'What is art?', options: ['A fundamental part of human culture', 'A waste of time', 'Only for artists', 'Nothing'], correctAnswer: 0 },
      { id: 2, question: 'What forms can art be found in?', options: ['Painting and sculpture', 'Music and literature', 'Film', 'All of the above'], correctAnswer: 3 },
      { id: 3, question: 'What does art have the power to do?', options: ['Inspire', 'Provoke thought', 'Foster empathy', 'All of the above'], correctAnswer: 3 },
      { id: 4, question: 'Who is art for?', options: ['Everyone', 'Only artists', 'Only rich people', 'Nobody'], correctAnswer: 0 }
    ]
  },
  {
    id: 71,
    title: 'Volunteering',
    text: `Volunteering is the act of giving time and effort to help others or a cause, without expecting payment. It is a powerful way to make a positive impact on your community and the world.
    Volunteering has many benefits, both for the volunteer and the community. It can help you develop new skills, meet new people, and gain valuable experience. It can also improve your mental health, increase your sense of purpose, and boost your overall well-being.
    There are countless ways to volunteer, from helping at a local food bank to participating in environmental cleanup projects. The key is to find an opportunity that aligns with your interests and values.
    By volunteering, you can contribute to a more compassionate and connected society.`,
    questions: [
      { id: 1, question: 'What is volunteering?', options: ['Giving time to help others without payment.', 'Getting paid to help others.', 'Forcing others to help.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What are some benefits of volunteering?', options: ['Developing new skills.', 'Meeting new people.', 'Gaining experience.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'How can you find a volunteering opportunity?', options: ['Find one that aligns with your interests.', 'Wait for someone to ask you.', 'Do nothing.', 'Only volunteer for money.'], correctAnswer: 0 },
      { id: 4, question: 'What can volunteering contribute to?', options: ['A more compassionate society.', 'More conflict.', 'Less connection.', 'Nothing.'], correctAnswer: 0 }
    ]
  },
  {
    id: 72,
    title: 'The Importance of Education',
    text: `Education is a fundamental human right and a key driver of personal and societal development. It provides individuals with the knowledge, skills, and values needed to lead fulfilling lives and contribute to their communities.
    Education can open up new opportunities, improve economic prospects, and foster critical thinking and problem-solving abilities. It also plays a crucial role in promoting social equality, reducing poverty, and advancing democracy.
    Investing in education is essential for creating a more prosperous and equitable future. By ensuring that everyone has access to quality education, we can unlock the potential of individuals and build a better world for all.`,
    questions: [
      { id: 1, question: 'What is education?', options: ['A fundamental human right.', 'A waste of time.', 'Only for the rich.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What can education provide?', options: ['Knowledge and skills.', 'Critical thinking.', 'New opportunities.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What role does education play in society?', options: ['Promoting social equality.', 'Reducing poverty.', 'Advancing democracy.', 'All of the above.'], correctAnswer: 3 },
      { id: 4, question: 'Why is investing in education essential?', options: ['For a prosperous future.', 'To increase poverty.', 'To reduce opportunities.', 'Nothing.'], correctAnswer: 0 }
    ]
  },
  {
    id: 73,
    title: 'The Benefits of Travel',
    text: `Travel is a wonderful way to experience new cultures, meet new people, and broaden our horizons. It allows us to step outside of our comfort zones, challenge our assumptions, and gain a deeper understanding of the world.
    Travel can also have many personal benefits, such as reducing stress, boosting creativity, and improving our problem-solving skills. It can also help us to develop a greater appreciation for our own lives and cultures.
    Whether it's exploring a new city, hiking in the mountains, or relaxing on a beach, travel can be a life-changing experience. By embracing the adventure of travel, we can enrich our lives and create lasting memories.`,
    questions: [
      { id: 1, question: 'What can travel allow us to do?', options: ['Experience new cultures.', 'Meet new people.', 'Broaden our horizons.', 'All of the above.'], correctAnswer: 3 },
      { id: 2, question: 'What is a personal benefit of travel?', options: ['Reducing stress.', 'Boosting creativity.', 'Improving problem-solving skills.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What can travel help us develop?', options: ['A greater appreciation for our own lives.', 'More stress.', 'Less creativity.', 'Nothing.'], correctAnswer: 0 },
      { id: 4, question: 'What can travel be?', options: ['A life-changing experience.', 'A waste of time.', 'Only for the rich.', 'Nothing.'], correctAnswer: 0 }
    ]
  },
  {
    id: 74,
    title: 'The Role of Media',
    text: `The media plays a powerful role in shaping public opinion, disseminating information, and influencing our perceptions of the world. From newspapers and television to social media and online news, the media is an essential part of our daily lives.
    The media can be a source of education, entertainment, and inspiration. It can also be a platform for diverse voices and perspectives, helping to foster understanding and empathy.
    However, the media also faces challenges, such as the spread of misinformation, the influence of bias, and the potential for manipulation. It is important to be critical consumers of media and to seek out diverse and reliable sources of information.`,
    questions: [
      { id: 1, question: 'What is the role of the media?', options: ['Shaping public opinion.', 'Disseminating information.', 'Influencing perceptions.', 'All of the above.'], correctAnswer: 3 },
      { id: 2, question: 'What can the media be a source of?', options: ['Education.', 'Entertainment.', 'Inspiration.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What are some challenges the media faces?', options: ['Misinformation.', 'Bias.', 'Manipulation.', 'All of the above.'], correctAnswer: 3 },
      { id: 4, question: 'What should we be as consumers of media?', options: ['Critical.', 'Passive.', 'Ignorant.', 'Nothing.'], correctAnswer: 0 }
    ]
  },
  {
    id: 75,
    title: 'Sustainable Living',
    text: `Sustainable living is a lifestyle that attempts to reduce an individual's or society's use of the Earth's natural resources and personal resources. It is often referred to as "going green" or "living lightly on the planet."
    Sustainable living involves making conscious choices about what we consume, how we travel, and how we manage our waste. It can include actions like reducing energy consumption, choosing sustainable products, and supporting local businesses.
    By adopting sustainable living practices, we can reduce our environmental impact, conserve natural resources, and contribute to a more sustainable future for everyone.`,
    questions: [
      { id: 1, question: 'What is sustainable living?', options: ['Reducing use of natural resources.', 'Increasing waste.', 'Using more energy.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What does sustainable living involve?', options: ['Conscious choices about consumption.', 'Reducing energy consumption.', 'Supporting local businesses.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What is another name for sustainable living?', options: ['Going green.', 'Living heavily.', 'Nothing.', 'Wasting resources.'], correctAnswer: 0 },
      { id: 4, question: 'What can sustainable living contribute to?', options: ['A more sustainable future.', 'Environmental degradation.', 'More waste.', 'Nothing.'], correctAnswer: 0 }
    ]
  },
  {
    id: 76,
    title: 'The Value of Friendship',
    text: `Friendship is a close relationship between two or more people, characterized by mutual affection, trust, and support. It is a fundamental part of human life, providing us with companionship, emotional support, and a sense of belonging.
    Friendships can have many benefits, such as improving our mental health, reducing stress, and increasing our overall happiness. They can also help us to develop social skills, broaden our perspectives, and learn from others.
    By nurturing our friendships and being a good friend, we can enrich our lives and build lasting connections that support us through the ups and downs of life.`,
    questions: [
      { id: 1, question: 'What is friendship?', options: ['A close relationship.', 'A waste of time.', 'Only for children.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What are some benefits of friendships?', options: ['Improving mental health.', 'Reducing stress.', 'Increasing happiness.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What can friendships help us develop?', options: ['Social skills.', 'Broaden perspectives.', 'Learn from others.', 'All of the above.'], correctAnswer: 3 },
      { id: 4, question: 'What can nurturing friendships do?', options: ['Enrich our lives.', 'Create conflict.', 'Nothing.', 'Increase stress.'], correctAnswer: 0 }
    ]
  },
  {
    id: 77,
    title: 'The Impact of Music',
    text: `Music is a universal language that has the power to evoke emotions, inspire creativity, and connect people from all over the world. It is an essential part of human culture and has been for thousands of years.
    Music can have many benefits, such as reducing stress, improving mood, and enhancing cognitive functions. It can also be a way to express ourselves, tell stories, and connect with others.
    Whether it's listening to music, playing an instrument, or singing, music can enrich our lives in countless ways. By engaging with music, we can celebrate human creativity and contribute to a more vibrant and diverse world.`,
    questions: [
      { id: 1, question: 'What is music?', options: ['A universal language.', 'A waste of time.', 'Only for musicians.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What are some benefits of music?', options: ['Reducing stress.', 'Improving mood.', 'Enhancing cognitive functions.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What can music be a way to do?', options: ['Express ourselves.', 'Tell stories.', 'Connect with others.', 'All of the above.'], correctAnswer: 3 },
      { id: 4, question: 'What can engaging with music do?', options: ['Enrich our lives.', 'Create conflict.', 'Nothing.', 'Increase stress.'], correctAnswer: 0 }
    ]
  },
  {
    id: 78,
    title: 'The Importance of Critical Thinking',
    text: `Critical thinking is the ability to analyze information, evaluate arguments, and make reasoned judgments. It is a fundamental skill for success in education, work, and daily life.
    Critical thinking allows us to question assumptions, identify biases, and think more clearly and logically. It can also help us to make better decisions, solve complex problems, and communicate more effectively.
    By developing our critical thinking skills, we can become more informed and responsible citizens, and make a positive impact on the world.`,
    questions: [
      { id: 1, question: 'What is critical thinking?', options: ['Analyzing information.', 'Evaluating arguments.', 'Making reasoned judgments.', 'All of the above.'], correctAnswer: 3 },
      { id: 2, question: 'What is critical thinking a fundamental skill for?', options: ['Success in education.', 'Success in work.', 'Success in daily life.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What can critical thinking help us do?', options: ['Make better decisions.', 'Solve complex problems.', 'Communicate more effectively.', 'All of the above.'], correctAnswer: 3 },
      { id: 4, question: 'What can developing critical thinking skills help us become?', options: ['More informed citizens.', 'Less responsible.', 'Nothing.', 'Less clear.'], correctAnswer: 0 }
    ]
  },
  {
    id: 79,
    title: 'The Future of Space Exploration',
    text: `Space exploration is the ongoing effort to discover and understand the universe beyond Earth. It has led to significant advancements in science, technology, and our understanding of our place in the cosmos.
    The future of space exploration holds many exciting possibilities, from exploring Mars and other planets to searching for signs of life beyond Earth. It also has the potential to drive innovation, inspire new generations, and foster international cooperation.
    While space exploration faces many challenges, such as high costs and technical difficulties, the pursuit of knowledge and discovery is a fundamental human drive that will continue to push us forward.`,
    questions: [
      { id: 1, question: 'What is space exploration?', options: ['Effort to understand the universe.', 'A waste of money.', 'Only for scientists.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What are some possibilities for the future of space exploration?', options: ['Exploring Mars.', 'Searching for life.', 'Driving innovation.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What does space exploration have the potential to do?', options: ['Inspire new generations.', 'Foster international cooperation.', 'Nothing.', 'Increase costs.'], correctAnswer: 0 },
      { id: 4, question: 'What is a fundamental human drive?', options: ['The pursuit of knowledge.', 'Nothing.', 'Avoiding discovery.', 'High costs.'], correctAnswer: 0 }
    ]
  },
  {
    id: 80,
    title: 'The Benefits of Meditation',
    text: `Meditation is a practice that involves training the mind to focus and redirect thoughts. It is often used to reduce stress, improve concentration, and enhance overall well-being.
    Meditation can have many benefits, such as reducing anxiety, improving sleep, and increasing self-awareness. It can also be a way to find inner peace, manage emotions, and develop a more positive outlook on life.
    Whether it's through guided meditation, mindfulness, or other techniques, meditation can be a powerful tool for personal growth and mental health. By making meditation a part of our daily routine, we can lead a more balanced and fulfilling life.`,
    questions: [
      { id: 1, question: 'What is meditation?', options: ['Training the mind to focus.', 'A waste of time.', 'Only for monks.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What are some benefits of meditation?', options: ['Reducing anxiety.', 'Improving sleep.', 'Increasing self-awareness.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What can meditation be a way to do?', options: ['Find inner peace.', 'Manage emotions.', 'Develop a positive outlook.', 'All of the above.'], correctAnswer: 3 },
      { id: 4, question: 'What can meditation be a powerful tool for?', options: ['Personal growth.', 'Nothing.', 'Increasing stress.', 'Less balance.'], correctAnswer: 0 }
    ]
  },
  {
    id: 81,
    title: 'The Importance of Empathy',
    text: `Empathy is the ability to understand and share the feelings of another person. It is a crucial skill for building strong relationships, fostering communication, and creating a more compassionate society.
    Empathy allows us to see the world from another person's perspective, which can help to reduce conflict and promote understanding. It is also a key component of emotional intelligence, enabling us to respond to others with kindness and support.
    By practicing empathy, we can build deeper connections, improve our social skills, and contribute to a more inclusive and supportive world.`,
    questions: [
      { id: 1, question: 'What is empathy?', options: ['Understanding feelings of others.', 'Ignoring others.', 'Only for friends.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What does empathy help to do?', options: ['Reduce conflict.', 'Promote understanding.', 'Build relationships.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What is empathy a key component of?', options: ['Emotional intelligence.', 'Nothing.', 'Anger.', 'Fear.'], correctAnswer: 0 },
      { id: 4, question: 'What can practicing empathy contribute to?', options: ['A more inclusive world.', 'More conflict.', 'Less connection.', 'Nothing.'], correctAnswer: 0 }
    ]
  },
  {
    id: 82,
    title: 'The Benefits of Gardening',
    text: `Gardening is a rewarding hobby that offers numerous physical and mental health benefits. It involves growing and caring for plants, which can be a great way to connect with nature and reduce stress.
    Gardening can improve physical health by providing light exercise, strengthening muscles, and increasing flexibility. It can also have mental health benefits, such as reducing anxiety, boosting mood, and increasing a sense of accomplishment.
    Whether you have a large backyard or a small balcony, gardening can be a wonderful way to enjoy the outdoors, grow your own food, and create a beautiful space.`,
    questions: [
      { id: 1, question: 'What is gardening?', options: ['Growing and caring for plants.', 'Wasting time.', 'Only for farmers.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What are some physical benefits of gardening?', options: ['Light exercise.', 'Strengthening muscles.', 'Increasing flexibility.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What are some mental health benefits of gardening?', options: ['Reducing anxiety.', 'Boosting mood.', 'Sense of accomplishment.', 'All of the above.'], correctAnswer: 3 },
      { id: 4, question: 'What can you grow in a garden?', options: ['Your own food.', 'Nothing.', 'Only weeds.', 'Only rocks.'], correctAnswer: 0 }
    ]
  },
  {
    id: 83,
    title: 'The History of the Internet',
    text: `The internet is a global network of interconnected computers that has revolutionized the way we live, work, and communicate. It began as a research project in the 1960s and has since grown into an essential part of our daily lives.
    The development of the internet has led to countless innovations, from email and social media to e-commerce and online learning. It has made information more accessible than ever before and has connected people from all over the world.
    As we look to the future, the internet will continue to evolve, shaping our world in ways we can only imagine.`,
    questions: [
      { id: 1, question: 'What is the internet?', options: ['Global network of computers.', 'A waste of time.', 'Only for scientists.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'When did the internet begin?', options: ['1960s.', '1990s.', '2000s.', 'Nothing.'], correctAnswer: 0 },
      { id: 3, question: 'What has the internet led to?', options: ['Countless innovations.', 'Nothing.', 'Less connection.', 'Less information.'], correctAnswer: 0 },
      { id: 4, question: 'What will the internet continue to do?', options: ['Evolve.', 'Stop.', 'Nothing.', 'Decrease.'], correctAnswer: 0 }
    ]
  },
  {
    id: 84,
    title: 'The Importance of Biodiversity',
    text: `Biodiversity refers to the variety of life on Earth, including all species of plants, animals, and microorganisms. It is essential for the health of our ecosystems and the survival of all living things.
    Biodiversity provides us with essential services, such as clean air and water, pollination of crops, and regulation of the climate. It also supports the resilience of ecosystems, helping them to adapt to environmental changes.
    Protecting biodiversity is crucial for ensuring a sustainable future and addressing the challenges of climate change and environmental degradation.`,
    questions: [
      { id: 1, question: 'What is biodiversity?', options: ['Variety of life on Earth.', 'Only plants.', 'Only animals.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What does biodiversity provide?', options: ['Clean air and water.', 'Pollination of crops.', 'Regulation of climate.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What does biodiversity support?', options: ['Resilience of ecosystems.', 'More pollution.', 'Nothing.', 'Less life.'], correctAnswer: 0 },
      { id: 4, question: 'Why is protecting biodiversity crucial?', options: ['For a sustainable future.', 'To increase pollution.', 'To reduce life.', 'Nothing.'], correctAnswer: 0 }
    ]
  },
  {
    id: 85,
    title: 'The Science of Happiness',
    text: `The science of happiness, also known as positive psychology, explores the factors that contribute to a fulfilling and happy life. It focuses on strengths, virtues, and positive experiences rather than just treating mental illness.
    Research has shown that happiness is influenced by a variety of factors, including genetics, life circumstances, and intentional activities. While we may not have control over everything, we can cultivate happiness through practices like gratitude, kindness, and mindfulness.
    By understanding the science of happiness, we can make conscious choices that lead to a more balanced and fulfilling life.`,
    questions: [
      { id: 1, question: 'What is positive psychology?', options: ['Science of happiness.', 'Treating mental illness.', 'Only for doctors.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What is happiness influenced by?', options: ['Genetics.', 'Life circumstances.', 'Intentional activities.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What can we cultivate happiness through?', options: ['Gratitude.', 'Kindness.', 'Mindfulness.', 'All of the above.'], correctAnswer: 3 },
      { id: 4, question: 'What can understanding the science of happiness help us do?', options: ['Make conscious choices.', 'Nothing.', 'Be less happy.', 'Be less balanced.'], correctAnswer: 0 }
    ]
  },
  {
    id: 86,
    title: 'The Impact of Social Media',
    text: `Social media has transformed the way we communicate, share information, and connect with others. While it offers many benefits, it also presents significant challenges, such as the spread of misinformation, cyberbullying, and the impact on mental health.
    It is important to be mindful of our social media usage and to engage with these platforms in a responsible and healthy way. This includes being critical of the information we consume, setting boundaries, and prioritizing real-life connections.
    By using social media thoughtfully, we can enjoy its benefits while minimizing its negative impacts.`,
    questions: [
      { id: 1, question: 'What has social media transformed?', options: ['Communication.', 'Sharing information.', 'Connecting with others.', 'All of the above.'], correctAnswer: 3 },
      { id: 2, question: 'What are some challenges of social media?', options: ['Misinformation.', 'Cyberbullying.', 'Impact on mental health.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What should we be of the information we consume?', options: ['Critical.', 'Passive.', 'Ignorant.', 'Nothing.'], correctAnswer: 0 },
      { id: 4, question: 'What can we enjoy by using social media thoughtfully?', options: ['Its benefits.', 'Nothing.', 'More negative impacts.', 'Less connection.'], correctAnswer: 0 }
    ]
  },
  {
    id: 87,
    title: 'The Value of Patience',
    text: `Patience is the ability to remain calm and composed in the face of challenges, delays, or difficulties. It is a valuable skill that can help us to manage stress, improve our decision-making, and build stronger relationships.
    Patience allows us to take the time to understand situations, consider different perspectives, and respond in a thoughtful and constructive way. It can also help us to persist in the face of obstacles and achieve our goals.
    By cultivating patience, we can lead a more balanced and fulfilling life, and navigate the ups and downs of life with grace.`,
    questions: [
      { id: 1, question: 'What is patience?', options: ['Remaining calm in face of challenges.', 'Getting angry.', 'Giving up.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What can patience help us do?', options: ['Manage stress.', 'Improve decision-making.', 'Build relationships.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What does patience allow us to do?', options: ['Understand situations.', 'Consider perspectives.', 'Respond thoughtfully.', 'All of the above.'], correctAnswer: 3 },
      { id: 4, question: 'What can cultivating patience help us do?', options: ['Lead a balanced life.', 'Nothing.', 'Be less graceful.', 'Be less fulfilled.'], correctAnswer: 0 }
    ]
  },
  {
    id: 88,
    title: 'The Importance of Nutrition',
    text: `Nutrition is the process of providing or obtaining the food necessary for health and growth. It is essential for maintaining good health, preventing chronic diseases, and supporting overall well-being.
    A balanced diet includes a variety of nutrient-dense foods, such as fruits, vegetables, whole grains, lean proteins, and healthy fats. Proper nutrition is crucial for energy, immune function, and cognitive performance.
    By making informed food choices and developing good eating habits, we can improve our overall health and lead a healthier life.`,
    questions: [
      { id: 1, question: 'What is nutrition?', options: ['Obtaining food for health.', 'Wasting food.', 'Only for athletes.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What is essential for?', options: ['Good health.', 'Preventing chronic diseases.', 'Supporting well-being.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What does a balanced diet include?', options: ['Fruits and vegetables.', 'Whole grains.', 'Lean proteins and healthy fats.', 'All of the above.'], correctAnswer: 3 },
      { id: 4, question: 'What can informed food choices improve?', options: ['Overall health.', 'Nothing.', 'Risk of diseases.', 'Nothing.'], correctAnswer: 0 }
    ]
  },
  {
    id: 89,
    title: 'The Wonders of the Ocean',
    text: `The ocean is a vast and mysterious world that covers over 70% of the Earth's surface. It is home to countless species of plants and animals, and it plays a critical role in regulating the climate and supporting life on Earth.
    The ocean is also a source of food, energy, and resources, and it has inspired human creativity and exploration for centuries. It is a vital part of our planet's health and well-being.
    Protecting the ocean is crucial for ensuring a sustainable future and addressing the challenges of climate change and environmental degradation.`,
    questions: [
      { id: 1, question: 'How much of the Earth\'s surface does the ocean cover?', options: ['Over 70%.', 'Under 50%.', 'Nothing.', 'Only 10%.'], correctAnswer: 0 },
      { id: 2, question: 'What is the ocean home to?', options: ['Countless species.', 'Nothing.', 'Only fish.', 'Only plastic.'], correctAnswer: 0 },
      { id: 3, question: 'What is the ocean a source of?', options: ['Food.', 'Energy.', 'Resources.', 'All of the above.'], correctAnswer: 3 },
      { id: 4, question: 'Why is protecting the ocean crucial?', options: ['For a sustainable future.', 'To increase pollution.', 'To reduce life.', 'Nothing.'], correctAnswer: 0 }
    ]
  },
  {
    id: 90,
    title: 'The Benefits of Teamwork',
    text: `Teamwork is the collaborative effort of a group to achieve a common goal or complete a task in the most effective and efficient way. It is a fundamental skill for success in work, education, and daily life.
    Teamwork allows us to combine our strengths, share knowledge, and support each other in achieving our goals. It can also help us to develop social skills, improve communication, and foster innovation.
    By working together and valuing the contributions of each team member, we can achieve more than we could alone and build stronger, more successful teams.`,
    questions: [
      { id: 1, question: 'What is teamwork?', options: ['Collaborative effort.', 'Working alone.', 'Wasting time.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What does teamwork allow us to do?', options: ['Combine strengths.', 'Share knowledge.', 'Support each other.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What can teamwork help us develop?', options: ['Social skills.', 'Communication.', 'Innovation.', 'All of the above.'], correctAnswer: 3 },
      { id: 4, question: 'What can we achieve by working together?', options: ['More than alone.', 'Nothing.', 'Less success.', 'Less innovation.'], correctAnswer: 0 }
    ]
  },
  {
    id: 91,
    title: 'The Importance of Sleep',
    text: `Sleep is a vital process that allows our bodies and minds to rest, recover, and function at their best. It is essential for physical health, cognitive performance, and emotional well-being.
    During sleep, the body repairs tissues, consolidates memories, and regulates hormones. A lack of sleep can lead to numerous health problems, including fatigue, weakened immune function, and increased risk of chronic diseases.
    By prioritizing quality sleep, we can improve our overall health, boost our productivity, and lead a more balanced and fulfilling life.`,
    questions: [
      { id: 1, question: 'What is sleep?', options: ['A vital process for rest.', 'A waste of time.', 'Only for children.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What is sleep essential for?', options: ['Physical health.', 'Cognitive performance.', 'Emotional well-being.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What happens during sleep?', options: ['Body repairs tissues.', 'Consolidates memories.', 'Regulates hormones.', 'All of the above.'], correctAnswer: 3 },
      { id: 4, question: 'What can a lack of sleep lead to?', options: ['Fatigue.', 'Weakened immune function.', 'Chronic diseases.', 'All of the above.'], correctAnswer: 3 }
    ]
  },
  {
    id: 92,
    title: 'The Benefits of Reading',
    text: `Reading is a powerful activity that can enrich our lives, expand our knowledge, and improve our cognitive abilities. It exposes us to new ideas, perspectives, and cultures, and can be a source of inspiration and enjoyment.
    Reading can improve vocabulary, enhance critical thinking skills, and reduce stress. It can also help us to develop empathy and understanding for others by allowing us to experience different lives and situations.
    Whether you prefer fiction or non-fiction, reading is a wonderful way to learn, grow, and explore the world from the comfort of your own home.`,
    questions: [
      { id: 1, question: 'What is reading?', options: ['A powerful activity.', 'A waste of time.', 'Only for students.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What can reading improve?', options: ['Vocabulary.', 'Critical thinking.', 'Stress reduction.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What can reading help us develop?', options: ['Empathy.', 'Understanding.', 'Nothing.', 'Less knowledge.'], correctAnswer: 0 },
      { id: 4, question: 'What can you explore through reading?', options: ['The world.', 'Nothing.', 'Only fiction.', 'Only non-fiction.'], correctAnswer: 0 }
    ]
  },
  {
    id: 93,
    title: 'The History of Space Exploration',
    text: `Space exploration has been a journey of discovery and innovation, pushing the boundaries of human knowledge and technology. From the first satellite in orbit to the landing on the moon, space exploration has captured the imagination of people around the world.
    The development of space exploration has led to countless technological advancements, from satellite communications and weather forecasting to medical breakthroughs and materials science. It has also helped us to understand our place in the universe.
    As we look to the future, space exploration will continue to inspire us, driving innovation and expanding our horizons beyond Earth.`,
    questions: [
      { id: 1, question: 'What has space exploration been?', options: ['A journey of discovery.', 'A waste of money.', 'Only for governments.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What has space exploration captured?', options: ['Imagination of people.', 'Nothing.', 'Only scientists.', 'Only astronauts.'], correctAnswer: 0 },
      { id: 3, question: 'What has space exploration led to?', options: ['Technological advancements.', 'Nothing.', 'Less knowledge.', 'Less innovation.'], correctAnswer: 0 },
      { id: 4, question: 'What will space exploration continue to do?', options: ['Inspire us.', 'Stop.', 'Nothing.', 'Decrease.'], correctAnswer: 0 }
    ]
  },
  {
    id: 94,
    title: 'The Importance of Financial Literacy',
    text: `Financial literacy is the ability to understand and effectively use various financial skills, including personal financial management, budgeting, and investing. It is a crucial skill for achieving financial stability and long-term success.
    Financial literacy allows us to make informed decisions about our money, avoid debt, and plan for the future. It can also help us to build wealth and achieve our financial goals.
    By developing financial literacy, we can take control of our financial lives, reduce stress, and build a more secure and prosperous future.`,
    questions: [
      { id: 1, question: 'What is financial literacy?', options: ['Understanding financial skills.', 'Ignoring money.', 'Only for bankers.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What does financial literacy allow us to do?', options: ['Make informed decisions.', 'Avoid debt.', 'Plan for the future.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What can financial literacy help us do?', options: ['Build wealth.', 'Achieve goals.', 'Nothing.', 'Less stability.'], correctAnswer: 0 },
      { id: 4, question: 'What can developing financial literacy help us do?', options: ['Take control of our lives.', 'Nothing.', 'Be less secure.', 'Be less prosperous.'], correctAnswer: 0 }
    ]
  },
  {
    id: 95,
    title: 'The Science of Climate Change',
    text: `Climate change refers to long-term shifts in temperatures and weather patterns on Earth. It is primarily driven by human activities, such as burning fossil fuels, deforestation, and industrial processes, which increase the concentration of greenhouse gases in the atmosphere.
    The impacts of climate change are far-reaching, including rising sea levels, more frequent and intense weather events, and threats to ecosystems and human health. It is one of the most significant challenges facing our planet today.
    Addressing climate change requires global cooperation, sustainable practices, and a commitment to reducing our carbon footprint and protecting our environment.`,
    questions: [
      { id: 1, question: 'What is climate change?', options: ['Long-term shifts in weather.', 'A natural cycle.', 'Nothing.', 'Only for scientists.'], correctAnswer: 0 },
      { id: 2, question: 'What is climate change primarily driven by?', options: ['Human activities.', 'Nothing.', 'Only nature.', 'Only volcanoes.'], correctAnswer: 0 },
      { id: 3, question: 'What are some impacts of climate change?', options: ['Rising sea levels.', 'More intense weather.', 'Threats to ecosystems.', 'All of the above.'], correctAnswer: 3 },
      { id: 4, question: 'What does addressing climate change require?', options: ['Global cooperation.', 'Sustainable practices.', 'Reducing carbon footprint.', 'All of the above.'], correctAnswer: 3 }
    ]
  },
  {
    id: 96,
    title: 'The Impact of Artificial Intelligence',
    text: `Artificial Intelligence (AI) is the simulation of human intelligence by machines, particularly computer systems. It is transforming the way we live, work, and interact, with applications ranging from healthcare and finance to transportation and entertainment.
    AI has the potential to solve complex problems, increase efficiency, and create new opportunities for innovation. However, it also presents significant challenges, such as ethical considerations, job displacement, and the need for regulation.
    By understanding and responsibly developing AI, we can harness its benefits while minimizing its negative impacts and ensuring it serves the best interests of humanity.`,
    questions: [
      { id: 1, question: 'What is AI?', options: ['Simulation of human intelligence.', 'A waste of time.', 'Only for robots.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What is AI transforming?', options: ['Healthcare.', 'Finance.', 'Transportation.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What does AI have the potential to do?', options: ['Solve complex problems.', 'Increase efficiency.', 'Create opportunities.', 'All of the above.'], correctAnswer: 3 },
      { id: 4, question: 'What does responsible development of AI require?', options: ['Understanding.', 'Regulation.', 'Ethical considerations.', 'All of the above.'], correctAnswer: 3 }
    ]
  },
  {
    id: 97,
    title: 'The Value of Integrity',
    text: `Integrity is the quality of being honest and having strong moral principles. It is a fundamental value that is essential for building trust, fostering respect, and creating a positive and ethical society.
    Integrity allows us to be consistent in our words and actions, even when it is difficult or unpopular. It is also a key component of leadership, enabling us to inspire others and lead with purpose.
    By practicing integrity, we can build deeper connections, improve our reputation, and contribute to a more honest and ethical world.`,
    questions: [
      { id: 1, question: 'What is integrity?', options: ['Quality of being honest.', 'Being dishonest.', 'Only for leaders.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What is integrity essential for?', options: ['Building trust.', 'Fostering respect.', 'Creating ethical society.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What does integrity allow us to do?', options: ['Be consistent.', 'Nothing.', 'Be less honest.', 'Be less moral.'], correctAnswer: 0 },
      { id: 4, question: 'What can practicing integrity contribute to?', options: ['A more honest world.', 'Nothing.', 'Less connection.', 'Less reputation.'], correctAnswer: 0 }
    ]
  },
  {
    id: 98,
    title: 'The Importance of Time Management',
    text: `Time management is the process of planning and exercising conscious control over the amount of time spent on specific activities. It is a crucial skill for increasing productivity, reducing stress, and achieving our goals.
    Time management allows us to prioritize tasks, set deadlines, and avoid procrastination. It can also help us to balance our work and personal lives, and make time for the things that truly matter.
    By developing time management skills, we can take control of our time, achieve more, and lead a more balanced and fulfilling life.`,
    questions: [
      { id: 1, question: 'What is time management?', options: ['Planning and controlling time.', 'Wasting time.', 'Only for workers.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What is time management crucial for?', options: ['Increasing productivity.', 'Reducing stress.', 'Achieving goals.', 'All of the above.'], correctAnswer: 3 },
      { id: 3, question: 'What does time management allow us to do?', options: ['Prioritize tasks.', 'Set deadlines.', 'Avoid procrastination.', 'All of the above.'], correctAnswer: 3 },
      { id: 4, question: 'What can developing time management skills help us do?', options: ['Take control of our time.', 'Nothing.', 'Be less productive.', 'Be less balanced.'], correctAnswer: 0 }
    ]
  },
  {
    id: 99,
    title: 'The Wonders of Ancient Civilizations',
    text: `Ancient civilizations have left behind a rich legacy of art, architecture, literature, and scientific knowledge. They have shaped the world we live in today and continue to inspire us with their achievements and innovations.
    From the pyramids of Egypt to the temples of Greece and the cities of the Maya, ancient civilizations have demonstrated the ingenuity and creativity of humanity. They have also taught us valuable lessons about the rise and fall of societies.
    By studying ancient civilizations, we can gain a deeper understanding of our past, appreciate the diversity of human culture, and learn from the experiences of those who came before us.`,
    questions: [
      { id: 1, question: 'What have ancient civilizations left behind?', options: ['A rich legacy.', 'Nothing.', 'Only ruins.', 'Only stories.'], correctAnswer: 0 },
      { id: 2, question: 'What have ancient civilizations demonstrated?', options: ['Ingenuity and creativity.', 'Nothing.', 'Only destruction.', 'Only war.'], correctAnswer: 0 },
      { id: 3, question: 'What have ancient civilizations taught us?', options: ['Lessons about societies.', 'Nothing.', 'Less understanding.', 'Less appreciation.'], correctAnswer: 0 },
      { id: 4, question: 'What can we gain by studying ancient civilizations?', options: ['Deeper understanding of past.', 'Nothing.', 'Less appreciation.', 'Less knowledge.'], correctAnswer: 0 }
    ]
  },
  {
    id: 100,
    title: 'The Power of Critical Thinking',
    text: `Critical thinking is the ability to analyze information, evaluate evidence, and make reasoned judgments. It is a fundamental skill for navigating the complex and information-rich world we live in today.
    Critical thinking allows us to question assumptions, identify biases, and make informed decisions. It is also a key component of problem-solving, enabling us to address challenges in a thoughtful and effective way.
    By developing critical thinking skills, we can become more independent thinkers, make better choices, and contribute to a more informed and rational society.`,
    questions: [
      { id: 1, question: 'What is critical thinking?', options: ['Ability to analyze information.', 'Accepting everything.', 'Only for scientists.', 'Nothing.'], correctAnswer: 0 },
      { id: 2, question: 'What is critical thinking a fundamental skill for?', options: ['Navigating the world.', 'Nothing.', 'Less knowledge.', 'Less reasoning.'], correctAnswer: 0 },
      { id: 3, question: 'What does critical thinking allow us to do?', options: ['Question assumptions.', 'Identify biases.', 'Make informed decisions.', 'All of the above.'], correctAnswer: 3 },
      { id: 4, question: 'What can developing critical thinking skills help us do?', options: ['Become independent thinkers.', 'Nothing.', 'Make worse choices.', 'Be less informed.'], correctAnswer: 0 }
    ]
  }
];

export default function Passages() {
  const [selectedPassage, setSelectedPassage] = useState<typeof PASSAGES[0] | null>(null);
  const [showDictionary, setShowDictionary] = useState(false);
  const [examStarted, setExamStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(3600); // 60 minutes
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [examFinished, setExamFinished] = useState(false);
  const [score, setScore] = useState(0);

  // New Words State
  const [clickedWords, setClickedWords] = useState<any[]>([]);
  const [explanations, setExplanations] = useState<Record<number, string>>({});
  const [loadingExplanation, setLoadingExplanation] = useState<number | null>(null);
  const [passageVocab, setPassageVocab] = useState<any[]>([]);
  const [learningWord, setLearningWord] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'passageVocabulary'), orderBy('createdAt', 'desc'), limit(100));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const words = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPassageVocab(words);
    });
    return () => unsubscribe();
  }, []);

  // Word Interaction State
  const [selectedWord, setSelectedWord] = useState<{ word: string, context: string } | null>(null);
  const [wordDetails, setWordDetails] = useState<any>(null);
  const [loadingWord, setLoadingWord] = useState(false);
  
  // Custom AI Context State
  const [showContexts, setShowContexts] = useState(false);
  const [loadingContexts, setLoadingContexts] = useState(false);
  const [aiContexts, setAiContexts] = useState<string[]>([]);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [addedToFlashcards, setAddedToFlashcards] = useState(false);

  const { addCards } = useFlashcards();
  const { user } = useAuth();
  const { progress, saveProgress } = usePassageProgress();

  const isAdmin = user?.email === "qwertyuiopqaz787898@gmail.com";

  // Load clicked words
  useEffect(() => {
    const savedWords = localStorage.getItem('clicked_words_detailed');
    if (savedWords) {
      setClickedWords(JSON.parse(savedWords));
    }
  }, []);

  // Timer Effect
  useEffect(() => {
    if (!examStarted || examFinished || timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [examStarted, examFinished, timeLeft]);

  // Finish exam when time is up
  useEffect(() => {
    if (timeLeft === 0 && examStarted && !examFinished) {
      handleFinishExam();
    }
  }, [timeLeft, examStarted, examFinished]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleStartExam = (passage: typeof PASSAGES[0]) => {
    sounds.swoosh();
    setSelectedPassage(passage);
    setExamStarted(true);
    setTimeLeft(3600);
    setAnswers({});
    setExamFinished(false);
    setScore(0);
  };

  const handleFinishExam = async () => {
    if (!selectedPassage) return;
    
    let correct = 0;
    selectedPassage.questions.forEach(q => {
      if (answers[q.id] === q.correctAnswer) correct++;
    });
    
    setScore(correct);
    setExamFinished(true);

    if (correct === selectedPassage.questions.length) {
      sounds.success();
    } else {
      sounds.pop();
    }

    // Save progress to Firestore
    if (user) {
      await saveProgress(selectedPassage.id, correct, selectedPassage.questions.length);
    }
  };

  const handleFetchExplanation = async (questionId: number) => {
    if (!selectedPassage) return;
    const question = selectedPassage.questions.find(q => q.id === questionId);
    if (!question) return;

    setLoadingExplanation(questionId);
    try {
      const result = await getQuestionExplanation(
        selectedPassage.text,
        question.question,
        question.options,
        question.options[question.correctAnswer]
      );
      setExplanations(prev => ({ ...prev, [questionId]: result.explanation }));
    } catch (error) {
      console.error("Error fetching explanation:", error);
    } finally {
      setLoadingExplanation(null);
    }
  };

  const handleWordClick = async (word: string, fullText: string) => {
    sounds.pop();
    // Clean the word from punctuation
    const cleanWord = word.replace(/[.,!?;:()"]/g, '').trim();
    if (!cleanWord || cleanWord.length < 2) return;

    // Add to clicked words
    setClickedWords(prev => {
      if (prev.includes(cleanWord)) return prev;
      const newWords = [cleanWord, ...prev].slice(0, 50); // Keep last 50
      localStorage.setItem('clicked_words', JSON.stringify(newWords));
      return newWords;
    });

    // Find the sentence containing the word for context
    const sentences = fullText.split(/[.!?]+/);
    const contextSentence = sentences.find(s => s.includes(cleanWord)) || fullText.substring(0, 100);

    setSelectedWord({ word: cleanWord, context: contextSentence.trim() });
    setWordDetails(null);
    setLoadingWord(true);
    setShowContexts(false);
    setAiContexts([]);

    try {
      const details = await getWordDetails(cleanWord, contextSentence.trim());
      
      // Fetch image from mentalImages collection if it exists
      try {
        const imageDocRef = doc(db, "mentalImages", cleanWord.toLowerCase());
        const docSnap = await getDoc(imageDocRef);
        if (docSnap.exists()) {
          details.imageUrl = docSnap.data().imageUrl;
        }
      } catch (e) {
        console.warn("Could not fetch image for word", e);
      }

      setWordDetails(details);
      
      // Add to clicked words with details
      setClickedWords(prev => {
        const exists = prev.find(w => w.word === cleanWord);
        if (exists) return prev;
        const newEntry = {
          word: cleanWord,
          meaning: details.arabicMeaning,
          example: contextSentence.trim(),
          timestamp: Date.now()
        };
        const newWords = [newEntry, ...prev].slice(0, 50);
        localStorage.setItem('clicked_words_detailed', JSON.stringify(newWords));
        return newWords;
      });

      // Auto-save to flashcards if user is logged in
      if (user) {
        addCards([{
          word: cleanWord,
          meaning: details.arabicMeaning,
          example: contextSentence.trim(),
        }]);
        setAddedToFlashcards(true);

        try {
          // Save to passage vocabulary if admin
          if (isAdmin) {
            await addDoc(collection(db, 'passageVocabulary'), {
              word: cleanWord,
              meaning: details.arabicMeaning,
              example: contextSentence.trim(),
              passageId: selectedPassage?.id || null,
              addedBy: user.uid,
              createdAt: Date.now()
            });
          }
        } catch (err) {
          console.error("Error saving to passage vocab:", err);
        }
      } else {
        setAddedToFlashcards(false);
      }
    } catch (error) {
      console.error("Error fetching word details:", error);
      alert("حصلت مشكلة في ترجمة الكلمة، جرب تاني.");
      setSelectedWord(null);
    } finally {
      setLoadingWord(false);
    }
  };

  const handleLoadContexts = async () => {
    sounds.tap();
    if (!selectedWord) return;
    setShowContexts(true);
    setLoadingContexts(true);
    try {
      const contexts = await getWordContexts(selectedWord.word);
      setAiContexts(contexts);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingContexts(false);
    }
  };

  const playTTS = async (text: string, id: string) => {
    if (playingAudio === id) return; // Already playing
    
    setPlayingAudio(id);
    try {
      const audioUrl = await generateTTS(text);
      if (audioUrl) {
        if (audioRef.current) {
          audioRef.current.pause();
        }
        const audio = new Audio(audioUrl);
        audioRef.current = audio;
        audio.onended = () => setPlayingAudio(null);
        audio.onerror = () => setPlayingAudio(null);
        await audio.play();
      } else {
        setPlayingAudio(null);
      }
    } catch (error) {
      console.error(error);
      setPlayingAudio(null);
    }
  };

  const handleRemoveWord = (word: string) => {
    setClickedWords(prev => {
      const newWords = prev.filter(w => w.word !== word);
      localStorage.setItem('clicked_words_detailed', JSON.stringify(newWords));
      return newWords;
    });
  };

  const renderClickableText = (text: string) => {
    // Split by words and non-words, keeping delimiters
    const parts = text.split(/([a-zA-Z0-9'-]+)/g);
    return parts.map((part, index) => {
      if (/[a-zA-Z0-9'-]+/.test(part)) {
        return (
          <span
            key={index}
            onClick={() => handleWordClick(part, text)}
            className="cursor-pointer hover:bg-indigo-100 hover:text-indigo-700 rounded px-0.5 transition-colors"
          >
            {part}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  // Dictionary View
  if (showDictionary) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="space-y-6"
      >
        <div className="flex items-center justify-between">
          <button 
            onClick={() => setShowDictionary(false)}
            className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100"
          >
            <ArrowRight className="w-5 h-5" />
            الرجوع للقطع
          </button>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            قاموس القطع <BrainCircuit className="w-6 h-6 text-indigo-500" />
          </h2>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 mb-6">
            هنا هتلاقي كل الكلمات الجديدة والصعبة اللي استخرجناها من قطع الفهم بالذكاء الاصطناعي. تقدر تتدرب عليها وتسمع نطقها.
          </p>
          
          {passageVocab.length === 0 ? (
            <div className="text-center py-12">
              <BrainCircuit className="w-16 h-16 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-500">لم يتم استخراج كلمات بعد. (خاصية للأدمن)</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {passageVocab.map((item, i) => (
                <div key={item.id || i} className="bg-slate-50 border border-slate-100 rounded-2xl p-4 hover:border-indigo-200 hover:shadow-md transition-all group">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-xl font-bold text-indigo-700" dir="ltr">{item.word}</h3>
                    <button
                      onClick={() => playTTS(item.word, item.id || `word-${i}`)}
                      className="p-2 bg-indigo-100 text-indigo-600 rounded-full hover:bg-indigo-200 transition-colors"
                    >
                      {playingAudio === (item.id || `word-${i}`) ? (
                        <div className="w-4 h-4 flex items-center justify-center gap-0.5">
                          <div className="w-1 h-3 bg-indigo-600 animate-pulse"></div>
                          <div className="w-1 h-4 bg-indigo-600 animate-pulse delay-75"></div>
                          <div className="w-1 h-2 bg-indigo-600 animate-pulse delay-150"></div>
                        </div>
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-slate-700 font-medium mb-2">{item.meaning}</p>
                  {item.example && (
                    <div className="bg-white p-3 rounded-xl border border-slate-100 text-sm text-slate-600 italic" dir="ltr">
                      "{item.example}"
                    </div>
                  )}
                  <button 
                    onClick={() => handleWordClick(item.word, item.example || "")}
                    className="mt-4 w-full py-2 bg-white border border-indigo-100 text-indigo-600 rounded-xl text-sm font-bold hover:bg-indigo-50 transition-colors"
                  >
                    تفاصيل أكثر وصورة
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Word Details Modal */}
        <AnimatePresence>
          {selectedWord && wordDetails && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
              onClick={() => setSelectedWord(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
                onClick={e => e.stopPropagation()}
              >
                {/* Modal Content (Reused from existing) */}
                <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-indigo-50/50">
                  <div className="flex items-center gap-4">
                    <h3 className="text-2xl font-black text-indigo-900" dir="ltr">{selectedWord.word}</h3>
                    <button
                      onClick={() => playTTS(selectedWord.word, 'modal-word')}
                      className="p-2 bg-white text-indigo-600 rounded-full hover:bg-indigo-100 transition-colors shadow-sm"
                    >
                      {playingAudio === 'modal-word' ? (
                        <div className="w-5 h-5 flex items-center justify-center gap-0.5">
                          <div className="w-1 h-3 bg-indigo-600 animate-pulse"></div>
                          <div className="w-1 h-4 bg-indigo-600 animate-pulse delay-75"></div>
                          <div className="w-1 h-2 bg-indigo-600 animate-pulse delay-150"></div>
                        </div>
                      ) : (
                        <Volume2 className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  <button onClick={() => setSelectedWord(null)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                  {wordDetails.imageUrl && (
                    <div className="w-full h-48 rounded-2xl overflow-hidden shadow-inner bg-slate-100">
                      <img src={wordDetails.imageUrl} alt={selectedWord.word} className="w-full h-full object-cover" />
                    </div>
                  )}
                  
                  <div className="space-y-4">
                    <div className="bg-indigo-50 p-4 rounded-2xl">
                      <p className="text-sm text-indigo-600 font-bold mb-1">المعنى بالعربي</p>
                      <p className="text-lg font-bold text-slate-800">{wordDetails.arabicMeaning}</p>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <p className="text-sm text-slate-500 font-bold mb-2">English Definition</p>
                      <p className="text-slate-700 mb-2" dir="ltr">{wordDetails.englishDefinition}</p>
                      <p className="text-sm text-slate-500 border-t border-slate-200 pt-2 mt-2">{wordDetails.arabicDefinition}</p>
                    </div>

                    {selectedWord.context && (
                      <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                        <p className="text-sm text-emerald-600 font-bold mb-2">السياق من القطعة</p>
                        <p className="text-slate-700 italic" dir="ltr">"{selectedWord.context}"</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  }

  // List View
  if (!examStarted) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="space-y-6"
      >
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              قطع الفهم (Reading Comprehension) <BookOpen className="w-6 h-6 text-indigo-500" />
            </h2>
            <button
              onClick={() => setShowDictionary(true)}
              className="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-colors"
            >
              <BrainCircuit className="w-5 h-5" />
              قاموس الكلمات الجديدة
            </button>
          </div>
          <p className="text-slate-500">
            تدرب على حل قطع الفهم من كتاب Senior. كل قطعة ليها وقت محدد، وأي كلمة تقف معاك تقدر تضغط عليها عشان تعرف معناها وتشوفها في سياقات مختلفة. لما تحل القطعة كلها صح، هيظهر عليها شريط "مكتمل".
          </p>
        </motion.div>

        {/* Passage Vocabulary Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              كلمات القطع (Passage Words) <BrainCircuit className="w-5 h-5 text-indigo-500" />
            </h3>
            {isAdmin && (
              <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full font-bold">وضع الأدمن مفعل</span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {passageVocab.map((item, i) => (
              <button
                key={item.id || i}
                onClick={() => handleWordClick(item.word, "")}
                className="bg-indigo-50/50 hover:bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl border border-indigo-100 transition-all text-sm font-medium flex items-center gap-2"
              >
                {item.word}
                {isAdmin && (
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      // Logic to delete if needed
                    }}
                    className="hover:text-red-500"
                  >
                    {/* Optional delete icon */}
                  </button>
                )}
              </button>
            ))}
            {passageVocab.length === 0 && (
              <p className="text-slate-400 text-sm italic py-2">لسه مفيش كلمات قطع مختارة.</p>
            )}
          </div>
        </motion.div>

        {/* New Words Section */}
        {clickedWords.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                كلمات جديدة (New Words) <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
              </h3>
              <button 
                onClick={() => {
                  setClickedWords([]);
                  localStorage.removeItem('clicked_words_detailed');
                }}
                className="text-slate-400 hover:text-red-500 transition-colors"
                title="مسح الكل"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {clickedWords.map((item, i) => (
                <div key={`${item.word}-${i}`} className="group relative">
                  <button
                    onClick={() => handleWordClick(item.word, "")}
                    className="bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 px-4 py-2 rounded-xl border border-slate-100 hover:border-indigo-200 transition-all text-sm font-medium flex items-center gap-2"
                  >
                    {item.word}
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleRemoveWord(item.word); }}
                    className="absolute -top-1 -right-1 bg-white text-slate-400 hover:text-red-500 rounded-full shadow-sm border border-slate-100 p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-4">
              * اضغط على الكلمة عشان تراجع معناها وتسمع نطقها وتشوفها في سياقات تانية.
            </p>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PASSAGES.map((passage, index) => {
            const isCompleted = progress[passage.id]?.completed;
            
            return (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                key={passage.id} 
                className={`bg-white p-6 rounded-2xl shadow-sm border relative overflow-hidden transition-all ${
                  isCompleted ? 'border-emerald-200 shadow-emerald-50' : 'border-slate-100 hover:shadow-md'
                }`}
              >
                {isCompleted && (
                  <div className="absolute top-0 right-0 bg-emerald-500 text-white px-6 py-1.5 rounded-bl-2xl text-sm font-bold flex items-center gap-2 shadow-lg z-10 border-b border-l border-white/20">
                    <Check className="w-4 h-4" /> مكتمل
                  </div>
                )}
                
                <h3 className="text-xl font-bold text-slate-800 mb-2" dir="ltr">{passage.title}</h3>
                {progress[passage.id] && (
                  <p className="text-sm text-slate-600 mb-2">
                    النتيجة: {progress[passage.id].score} / {progress[passage.id].totalQuestions}
                  </p>
                )}
                <p className="text-slate-500 text-sm mb-4 line-clamp-2" dir="ltr">{passage.text}</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500 flex items-center gap-1">
                    <Clock className="w-4 h-4" /> 60 دقيقة
                  </span>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleStartExam(passage)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      isCompleted 
                        ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' 
                        : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                    }`}
                  >
                    {isCompleted ? 'إعادة الامتحان' : 'ابدأ الامتحان'}
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    );
  }

  // Exam View
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6 relative"
    >
      {/* Header / Timer */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between sticky top-20 z-10">
        <button
          onClick={() => { sounds.tap(); setExamStarted(false); }}
          className="text-slate-500 hover:text-slate-700 flex items-center gap-1 text-sm font-medium"
        >
          <ChevronRight className="w-4 h-4" /> رجوع للقائمة
        </button>
        <div className={`flex items-center gap-2 font-bold text-xl ${timeLeft < 300 ? 'text-red-500 animate-pulse' : 'text-slate-800'}`}>
          <Clock className="w-6 h-6" />
          <span dir="ltr">{formatTime(timeLeft)}</span>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {/* Passage Text */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-2xl font-bold text-slate-800 mb-6" dir="ltr">{selectedPassage?.title}</h3>
          <div className="prose prose-slate max-w-none text-slate-700 leading-loose text-lg" dir="ltr">
            {selectedPassage && renderClickableText(selectedPassage.text)}
          </div>
        </div>

        {/* Questions */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-fit">
          <h3 className="text-xl font-bold text-slate-800 mb-6">الأسئلة</h3>
          
          {examFinished && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`mb-6 p-6 rounded-xl text-center border-2 ${
                score === selectedPassage?.questions.length 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                  : 'bg-indigo-50 border-indigo-100 text-indigo-800'
              }`}
            >
              {score === selectedPassage?.questions.length ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="w-16 h-16 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-lg mb-2">
                    <Trophy className="w-8 h-8" />
                  </div>
                  <h4 className="text-2xl font-bold">عاش يا بطل!</h4>
                  <p className="text-emerald-600 font-medium">حليت القطعة كلها صح وتم تعليمها كمكتملة.</p>
                </div>
              ) : (
                <>
                  <h4 className="text-lg font-bold mb-1">النتيجة</h4>
                  <p className="text-3xl font-bold text-indigo-600">
                    {score} / {selectedPassage?.questions.length}
                  </p>
                  <p className="text-slate-500 mt-2 text-sm">حاول تاني عشان تقفلها وتظهر علامة "مكتمل".</p>
                </>
              )}
            </motion.div>
          )}

          <div className="space-y-8">
            {selectedPassage?.questions.map((q, index) => (
              <div key={q.id} className="space-y-4">
                <div className="font-bold text-slate-800 text-lg" dir="ltr">
                  <span className="mr-2">{index + 1}.</span>
                  {renderClickableText(q.question)}
                </div>
                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = answers[q.id] === optIdx;
                    const isCorrect = q.correctAnswer === optIdx;
                    
                    let btnClass = "w-full text-left px-4 py-3 rounded-xl border transition-colors ";
                    if (!examFinished) {
                      btnClass += isSelected ? "bg-indigo-50 border-indigo-500 text-indigo-700" : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700";
                    } else {
                      if (isCorrect) {
                        btnClass += "bg-emerald-50 border-emerald-500 text-emerald-700 font-bold";
                      } else if (isSelected && !isCorrect) {
                        btnClass += "bg-red-50 border-red-500 text-red-700";
                      } else {
                        btnClass += "bg-white border-slate-200 text-slate-400 opacity-50";
                      }
                    }

                    return (
                      <div key={optIdx} className="space-y-2">
                        <motion.button
                          whileHover={!examFinished ? { scale: 1.01 } : {}}
                          whileTap={!examFinished ? { scale: 0.99 } : {}}
                          disabled={examFinished}
                          onClick={() => { sounds.tap(); setAnswers(prev => ({ ...prev, [q.id]: optIdx })); }}
                          className={btnClass}
                          dir="ltr"
                        >
                          <div className="flex items-center justify-between">
                            <span>{renderClickableText(opt)}</span>
                            {examFinished && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                          </div>
                        </motion.button>

                        {examFinished && isSelected && !isCorrect && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-sm"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-red-600 font-bold flex items-center gap-1">
                                <X className="w-4 h-4" /> إجابة خاطئة
                              </span>
                              {!explanations[q.id] ? (
                                <button
                                  onClick={() => handleFetchExplanation(q.id)}
                                  disabled={loadingExplanation === q.id}
                                  className="text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
                                >
                                  {loadingExplanation === q.id ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <HelpCircle className="w-4 h-4" />
                                  )}
                                  ليه الإجابة دي غلط؟ (تفسير)
                                </button>
                              ) : null}
                            </div>
                            
                            {explanations[q.id] && (
                              <div className="text-slate-700 leading-relaxed">
                                <p className="font-bold text-indigo-600 mb-1">التفسير:</p>
                                {explanations[q.id]}
                              </div>
                            )}
                          </motion.div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {!examFinished && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleFinishExam}
              className="w-full mt-8 px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
            >
              تسليم الإجابات
            </motion.button>
          )}
          
          {examFinished && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { sounds.tap(); setExamStarted(false); }}
              className="w-full mt-4 px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-medium hover:bg-slate-200 transition-colors"
            >
              العودة للقائمة
            </motion.button>
          )}
        </div>
      </div>

      {/* Word Details Modal */}
      <AnimatePresence>
        {selectedWord && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-2xl rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-3">
                  <h3 className="text-2xl font-bold text-indigo-600" dir="ltr">{selectedWord.word}</h3>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => playTTS(selectedWord.word, 'word')}
                    className={`p-2 rounded-full transition-colors ${playingAudio === 'word' ? 'bg-indigo-100 text-indigo-600' : 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'}`}
                    title="اسمع النطق"
                  >
                    {playingAudio === 'word' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Volume2 className="w-5 h-5" />}
                  </motion.button>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => { sounds.tap(); setSelectedWord(null); }}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>

              <div className="p-6 overflow-y-auto">
                {loadingWord ? (
                  <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                    <Loader2 className="w-8 h-8 animate-spin mb-4 text-indigo-500" />
                    <p>بنجيب معنى الكلمة وتفاصيلها...</p>
                  </div>
                ) : wordDetails ? (
                  <div className="space-y-6">
                    {/* Meaning */}
                    <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm text-indigo-600 font-medium">المعنى بالعربي في السياق:</p>
                        {user ? (
                          <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> تم الحفظ في الكلمات الجديدة
                          </span>
                        ) : (
                          <button
                            onClick={signInWithGoogle}
                            className="text-xs bg-indigo-100 text-indigo-700 hover:bg-indigo-200 px-3 py-1.5 rounded-full flex items-center gap-1 transition-colors font-medium"
                          >
                            <LogIn className="w-3 h-3" /> سجل دخول للحفظ
                          </button>
                        )}
                      </div>
                      <p className="text-xl font-bold text-slate-800">{wordDetails.arabicMeaning}</p>
                    </div>

                    {/* Definitions */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <p className="text-sm text-slate-500 font-medium mb-1">English Definition:</p>
                        <p className="text-slate-700 font-medium" dir="ltr">{wordDetails.englishDefinition}</p>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <p className="text-sm text-slate-500 font-medium mb-1">ترجمة الوصف:</p>
                        <p className="text-slate-700 font-medium">{wordDetails.arabicDefinition}</p>
                      </div>
                    </div>

                    {/* Learn in Word Lab Button */}
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        sounds.tap();
                        setLearningWord(selectedWord.word);
                        setSelectedWord(null);
                      }}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-amber-50 text-amber-600 rounded-xl font-bold hover:bg-amber-100 transition-colors border border-amber-100"
                    >
                      <Sparkles className="w-5 h-5" />
                      تعلم الكلمة في مختبر الكلمات (Word Lab)
                    </motion.button>

                    {/* Actions */}
                    <div className="pt-4 border-t border-slate-100">
                      {!showContexts ? (
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={handleLoadContexts}
                          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-50 text-red-600 rounded-xl font-medium hover:bg-red-100 transition-colors"
                        >
                          <PlayCircle className="w-5 h-5" />
                          اسمع الكلمة في سياقات مختلفة (AI)
                        </motion.button>
                      ) : (
                        <div className="space-y-4">
                          <h4 className="font-bold text-slate-800 flex items-center gap-2">
                            <PlayCircle className="w-5 h-5 text-red-500" />
                            أمثلة نطق الذكاء الاصطناعي
                          </h4>
                          
                          {loadingContexts ? (
                            <div className="flex justify-center py-4">
                              <Loader2 className="w-6 h-6 animate-spin text-red-500" />
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {aiContexts.map((sentence, idx) => (
                                <div key={idx} className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                                  <button
                                    onClick={() => playTTS(sentence, `ctx-${idx}`)}
                                    className={`shrink-0 p-2 rounded-full transition-colors ${playingAudio === `ctx-${idx}` ? 'bg-red-100 text-red-600' : 'bg-white text-slate-400 hover:text-red-600 shadow-sm border border-slate-200'}`}
                                  >
                                    {playingAudio === `ctx-${idx}` ? <Loader2 className="w-4 h-4 animate-spin" /> : <Volume2 className="w-4 h-4" />}
                                  </button>
                                  <p className="text-slate-700 font-medium leading-relaxed pt-1" dir="ltr">
                                    {/* Highlight the word in the sentence */}
                                    {sentence.split(new RegExp(`(${selectedWord.word})`, 'gi')).map((part, i) => 
                                      part.toLowerCase() === selectedWord.word.toLowerCase() 
                                        ? <span key={`${part}-${i}`} className="text-red-600 font-bold bg-red-50 px-1 rounded">{part}</span>
                                        : <span key={`${part}-${i}`}>{part}</span>
                                    )}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ) : null}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Word Lab Modal */}
      <AnimatePresence>
        {learningWord && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden max-h-[95vh] flex flex-col relative"
            >
              <button 
                onClick={() => setLearningWord(null)}
                className="absolute top-4 right-4 z-10 p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"
              >
                <X className="w-6 h-6 text-slate-500" />
              </button>
              <div className="overflow-y-auto p-6">
                <WordLab initialWord={learningWord} />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

