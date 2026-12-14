// The static and animated edge share one contour. At the first join both
// handles point along the same tangent; S reflects the second join's handle.
export function wavePath(lift=0){
 const left=98+32*lift,knot=165+32*lift,crest=49-8*lift,right=238;
 const slope=(37+5*lift)/(right-left);
 return `M0 10 C75 ${-18+12*lift} ${left} ${crest-slope*(knot-left)} ${knot} ${crest} C${right} ${crest+slope*(right-knot)} 268 ${13+9*lift} ${330+39*lift} ${4+7*lift} S${479+2*lift} ${57-9*lift} 596 22 L596 61H0Z`;
}
