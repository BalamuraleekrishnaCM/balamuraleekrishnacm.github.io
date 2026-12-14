const printButton = document.getElementById('print-cv');

printButton.addEventListener('click', () => {
    window.print();
});
printButton.hidden = false;
