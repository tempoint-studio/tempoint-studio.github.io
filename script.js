// Год в подвале. Больше ничего: сайт работает и без JavaScript (кроме галереи логотипов).
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
