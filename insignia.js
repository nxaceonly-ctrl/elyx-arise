'use strict';

// Les entailles laissent passer le fond des panneaux de la guilde.
const Insignia={
  status:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M12 1 17 4 22 3 20.6 12 18 13.7 20 13 17 18 12 23 5 17 2 9 2 3 7 4ZM12 4 7 7 4.7 6.5 6 12 12 19 18 11 19 6.5 17 7ZM12 6.5 16 11.5 12 10 8 11.5ZM12 12 14 13 12 16 10 13Z"/>',
  games:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M1 3 8 6 11 6 13 8 15 5 23 3 20 7 23 6 21 9 23 18 21 21 15 15 9 15 3 21 1 18 3 9 1 6 4 7ZM6 8V10H4V12H6V14H8V12H10V10H8V8ZM18 7.5 16.3 9.2 18 11 19.7 9.2ZM15 10.5 13.3 12.2 15 14 16.7 12.2Z"/>',
  chat:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M1 6 5 2 22 2 19 5 19 12 16 15 9 15 2 21 3 15 1 15ZM4 7 16 5.5 15 8 5 8.5ZM5 10.5 13 10 12 12 4 12.3ZM21 7 23 5 22 18 20 18 22 23 15 18.5 8 19 11 16.7 17 16.5 21 13Z"/>',
  quests:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M4 2H21L23 7H19L17 19 14 22H3L1 16H4L5.5 6ZM7 5 5.7 14.5H13.7L15 17 16.5 5ZM3.5 18 4.5 20H13L12 18ZM7.3 9 10 10.2 15.4 6 10 13Z"/>',
  army:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M1 1 8 7 12 1 16 7 23 1 21 10 19 12 21 11 19 17 14 21 15 16 12 23 9 16 10 21 5 17 3 11 5 12 3 10ZM4.5 8 10.5 11.5 10 14 6 12ZM19.5 8 13.5 11.5 14 14 18 12ZM12 5 10.5 7.5 12 10 13.5 7.5Z"/>',
  gem:'<path fill="currentColor" stroke="none" d="M12 1 7.5 9H2ZM13.5 1.5 21.8 9H16L12.8 3ZM11.5 5 14 9H9.4ZM2 10.5H7L11 22ZM8.7 10.5H15L12 19ZM16.7 10.5H22L13 23Z"/>',
  gear:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M10 1H15L15.5 4 18 5.5 21 4.5 23 9 20 11 19.8 14 22.5 16 20 20 17 19 14.5 20 14 23H9L8.5 20 6 18.5 3 19.5 1 15 4 13 4.2 10 1.5 8 4 4 7 5 9.5 4ZM12 5.5 17 9 17.5 14 12 18.5 7 15 6.5 10ZM12 8.7 14.6 12 12 15.3 9.4 12Z"/>',
  sound:'<path fill="currentColor" stroke="none" d="M1 9 5 8 12 3 11.5 16 13 21 5 16 1 15ZM14 7Q21 12 14 17L15.2 12ZM16 2Q29 11 16 22C20 15 21 10 16 2Z"/>',
  mute:'<path fill="currentColor" stroke="none" d="M1 9 5 8 12 3 11.5 16 13 21 5 16 1 15ZM14 7 18 10 23 5 20 12 23 17 18.5 14 14 19 17 12Z"/>',
  expand:'<path fill="currentColor" stroke="none" d="M2 2H11L6 4.5 8 7 7 8 4.5 6 2 11ZM22 2V11L19.5 6 17 8 16 7 18 4.5 13 2ZM22 22H13L18 19.5 16 17 17 16 19.5 18 22 13ZM2 22V13L4.5 18 7 16 8 17 6 19.5 11 22Z"/>',
  shrink:'<path fill="currentColor" stroke="none" d="M9.5 9.5 1 9 6 6.8 2 2 6.8 6 9 1ZM14.5 9.5 15 1 17.2 6 22 2 18 6.8 23 9ZM14.5 14.5 23 15 18 17.2 22 22 17.2 18 15 23ZM9.5 14.5 9 23 6.8 18 2 22 6 17.2 1 15Z"/>'
};
