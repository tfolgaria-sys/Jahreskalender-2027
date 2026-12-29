/* Open the real today's motto only within the calendar year. */
if(nowIndex>=0&&nowIndex<dates.length){
 shownMonth=dates[nowIndex].getMonth();select(nowIndex,false);renderView();openMotto(true);
}
