// Central policy parameters; civil dates supplied by caller in Europe/Paris.
export const config=Object.freeze({
 balance:Object.freeze({min:0.4,max:0.6,target:0.5}),
 formatsTarget:5,preferredMaxCycleShare:0.25,
 cadences:Object.freeze({headline:1,headlineThought:1,secondaryArticles:1,subject:3,meditationThought:3,meditation:3,elsewhere:2,additionalReadings:1}),
 historyDays:Object.freeze({id:7,author:7,cycle:30,perspective:30,key:7,heritage:90}),
 collectionLimit:4,themeCandidateLimit:12,beamWidth:80,
 weights:Object.freeze({formats:30,cycles:8,families:6,perspectives:4,authors:4,imbalance:12,unknown:20,excess:5})
});
