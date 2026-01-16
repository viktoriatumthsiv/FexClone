// Оновлення статистики при запуску
function updateStats() {
    axios.get('/api/stats')
        .then(res => $('#fileCount').text(res.data.count))
        .catch(err => console.log('Статистика поки недоступна'));
}
updateStats();

$('#uploadBtn').click(async function() {
    const fileInput = document.getElementById('fileInput');
    if (!fileInput.files.length) return alert('Будь ласка, виберіть файл');

    const formData = new FormData();
    formData.append('file', fileInput.files[0]);

    $(this).text('Надсилаємо...').prop('disabled', true);

    try {
        // Використовуємо відносний шлях /upload
        const res = await axios.post('/upload', formData);
        $('#pinOutput').text(res.data.pincode);
        $('#result').show(); // Показуємо блок з PIN
        updateStats();
        alert('Успішно!');
    } catch (err) {
        console.error(err);
        alert('Помилка завантаження. Перевірте консоль сервера.');
    } finally {
        $(this).text('Відправити').prop('disabled', false);
    }
});

$('#downloadBtn').click(function() {
    const pin = $('#pinInput').val();
    if (pin.length !== 6) return alert('Введіть 6 цифр');
    // Відносний шлях для скачування
    window.location.href = `/download/${pin}`;
});