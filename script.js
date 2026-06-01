const TELEGRAM_BOT_TOKEN = '8934700162:AAEwK2J0jH8MLCRuZ6xL4HBv5c00mor_RiE';
const TELEGRAM_CHAT_ID = '1022791717';

document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const heartsContainer = document.getElementById('hearts-container');
    const steps = document.querySelectorAll('.step');
    const noBtn = document.getElementById('no-btn');
    const yesBtn = document.getElementById('yes-btn');
    const nextToDate = document.getElementById('next-to-date');
    const nextToFood = document.getElementById('next-to-food');
    const nextToPickup = document.getElementById('next-to-pickup');
    const nextToFinal = document.getElementById('next-to-final');
    const foodCards = document.querySelectorAll('.food-card');
    const pickupCards = document.querySelectorAll('.pickup-card');
    const otherFoodInputContainer = document.getElementById('other-food-input-container');
    const otherFoodNameInput = document.getElementById('other-food-name');
    const datePicker = document.getElementById('date-picker');
    const timePicker = document.getElementById('time-picker');
    const finalMessage = document.getElementById('final-message');

    let selectedDate = '';
    let selectedTime = '';
    let selectedFood = '';
    let selectedLocation = '';
    const MY_PHONE_NUMBER = '998901234567'; // O'zingizning raqamingizni shu yerga yozing (faqat raqamlar)

    // 1. Create floating hearts
    function createHeart() {
        const heart = document.createElement('div');
        heart.classList.add('heart');
        heart.innerHTML = '❤️';
        heart.style.left = Math.random() * 100 + 'vw';
        heart.style.animationDuration = Math.random() * 3 + 7 + 's';
        heart.style.fontSize = Math.random() * 20 + 10 + 'px';
        heartsContainer.appendChild(heart);

        setTimeout(() => {
            heart.remove();
        }, 10000);
    }

    setInterval(createHeart, 500);

    // 2. Navigation Logic
    function goToStep(stepNumber) {
        steps.forEach(step => step.classList.remove('active'));
        document.getElementById(`step-${stepNumber}`).classList.add('active');
    }

    // Step 1: Proposal
    yesBtn.addEventListener('click', () => goToStep(2));

    // "NO" button logic
    const moveButton = () => {
        const x = Math.random() * (window.innerWidth - noBtn.offsetWidth);
        const y = Math.random() * (window.innerHeight - noBtn.offsetHeight);
        
        noBtn.style.transition = 'none';
        noBtn.style.position = 'fixed';
        noBtn.style.left = `${x}px`;
        noBtn.style.top = `${y}px`;
    };

    noBtn.addEventListener('mouseover', moveButton);
    noBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        moveButton();
    });

    // Step 2: Reaction
    nextToDate.addEventListener('click', () => goToStep(3));

    // Step 3: Date & Time
    nextToFood.addEventListener('click', () => {
        if (!datePicker.value) {
            alert('Iltimos, kunni tanlang! 😊');
            return;
        }
        selectedDate = datePicker.value;
        selectedTime = timePicker.options[timePicker.selectedIndex].text.split(' - ')[0];
        goToStep(4);
    });

    // Step 4: Food Selection
    foodCards.forEach(card => {
        card.addEventListener('click', () => {
            foodCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            
            if (card.id === 'other-food-card') {
                otherFoodInputContainer.style.display = 'block';
                otherFoodNameInput.focus();
                selectedFood = ''; // Clear until they type
                nextToPickup.disabled = true;
            } else {
                otherFoodInputContainer.style.display = 'none';
                selectedFood = card.dataset.food;
                nextToPickup.disabled = false;
            }
        });
    });

    otherFoodNameInput.addEventListener('input', (e) => {
        selectedFood = e.target.value.trim();
        nextToPickup.disabled = selectedFood.length === 0;
    });

    nextToPickup.addEventListener('click', () => {
        goToStep(5);
    });

    // Step 5: Pickup Location Selection
    pickupCards.forEach(card => {
        card.addEventListener('click', () => {
            pickupCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            selectedLocation = card.dataset.location;
            nextToFinal.disabled = false;
        });
    });

    // Telegram yuborish funksiyasi
    async function sendToTelegram() {
        const text = `❤️ Yangi uchrashuv javobi!\n\n` +
                     `📅 Sana: ${selectedDate}\n` +
                     `⏰ Vaqt: ${selectedTime}\n` +
                     `🍕 Taom: ${selectedFood}\n` +
                     `🚗 Olib ketish: ${selectedLocation}`;
        
        const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
        
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    chat_id: TELEGRAM_CHAT_ID,
                    text: text,
                    parse_mode: 'HTML'
                })
            });
            
            if (response.ok) {
                return true;
            } else {
                console.error('Telegram error:', await response.text());
                return false;
            }
        } catch (error) {
            console.error('Fetch error:', error);
            return false;
        }
    }

    nextToFinal.addEventListener('click', async () => {
        nextToFinal.disabled = true;
        nextToFinal.innerText = 'Yuborilmoqda... ⏳';

        const success = await sendToTelegram();
        
        if (success) {
            finalMessage.innerHTML = `Yo'q demaganingdan xursandman! <br><br> 
                📍 Reja: <b>${selectedDate}</b> kuni, soat <b>${selectedTime}</b> da uchrashamiz. <br>
                🍴 Taom: <b>${selectedFood}</b> yeymiz! <br>
                🚗 Joy: <b>${selectedLocation}</b> <br><br>
                Soat ${selectedTime} da tayyor bo'l, seni olib ketgani boraman! 🚗`;
            
            goToStep(6);
        } else {
            alert('Xatolik: Botga hali xabar yozmaganga o\'xshaysiz! 🛑\n\nIltimos, avval Telegram-da botni topib "Start" tugmasini bosing va qaytadan urinib ko\'ring.');
            nextToFinal.disabled = false;
            nextToFinal.innerText = 'Bo\'ldi, ketdik! 🚀';
        }
    });

    // WhatsApp mantiqi olib tashlandi (foydalanuvchi so'roviga ko'ra)

    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    datePicker.setAttribute('min', today);
});
