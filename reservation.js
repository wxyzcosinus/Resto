// main.js - Gestion des interactions de réservation

document.addEventListener('DOMContentLoaded', function() {
    // Éléments du DOM
    const reservationContainer = document.querySelector('.reservation-container');
    const btnPrimary = document.querySelector('.btn-primary');
    const btnSecondary = document.querySelector('.btn-secondary');
    const optionCards = document.querySelectorAll('.option-card');
    const btnSelects = document.querySelectorAll('.btn-select');
    const customizationForm = document.getElementById('custom-form');
    const selectionPreview = document.getElementById('selection-preview');
    const btnContinue = document.querySelector('.btn-continue');
    const btnCall = document.querySelector('.btn-call');
    const btnSimple = document.querySelector('.btn-simple');
    const btnCheck = document.querySelector('.btn-check');
    const availabilityResult = document.getElementById('availability-result');
    const timePicker = document.querySelector('.time-picker');

    // État de la réservation
    let reservationState = {
        typeTable: '',
        nombrePersonnes: '',
        espace: '',
        ambiance: [],
        confort: [],
        equipements: [],
        occasion: '',
        heure: ''
    };

    // Initialisation
    initReservationSystem();

    function initReservationSystem() {
        setupEventListeners();
        updatePreview();
    }

    function setupEventListeners() {
        // Boutons d'en-tête
        btnPrimary.addEventListener('click', startCustomization);
        btnSecondary.addEventListener('click', quickReservation);

        // Options rapides
        optionCards.forEach(card => {
            card.addEventListener('click', function() {
                selectOption(this.dataset.type);
            });
        });

        btnSelects.forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                selectOption(this.dataset.option);
            });
        });

        // Formulaire de personnalisation
        customizationForm.addEventListener('submit', handleFormSubmit);
        customizationForm.addEventListener('change', updatePreview);

        // Boutons d'assistance
        btnCall.addEventListener('click', callAdvisor);
        btnSimple.addEventListener('click', quickReservation);
        btnCheck.addEventListener('click', checkAvailability);
        btnContinue.addEventListener('click', proceedToDateTime);

        // Navigation fluide
        setupSmoothScrolling();
    }

    function startCustomization() {
        // Scroll vers le formulaire de personnalisation
        document.getElementById('custom-form').scrollIntoView({ 
            behavior: 'smooth' 
        });
        
        // Animation d'apparition
        customizationForm.style.opacity = '0';
        customizationForm.style.transform = 'translateY(20px)';
        customizationForm.style.display = 'block';
        
        setTimeout(() => {
            customizationForm.style.transition = 'all 0.5s ease';
            customizationForm.style.opacity = '1';
            customizationForm.style.transform = 'translateY(0)';
        }, 100);
    }

    function selectOption(optionType) {
        // Mettre à jour l'état
        reservationState.typeTable = optionType;
        
        // Mettre en évidence la carte sélectionnée
        optionCards.forEach(card => {
            card.style.borderColor = '#e0e0e0';
            card.style.transform = 'translateY(0)';
        });
        
        const selectedCard = document.querySelector(`[data-type="${optionType}"]`);
        selectedCard.style.borderColor = '#BF4C00';
        selectedCard.style.transform = 'translateY(-5px)';
        
        // Mettre à jour l'aperçu
        updatePreview();
        
        // Scroll vers le formulaire
        startCustomization();
        
        // Feedback visuel
        showFeedback(`Option "${getOptionName(optionType)}" sélectionnée !`);
    }

    function getOptionName(optionType) {
        const names = {
            'intime': 'Table Intime "Sakura"',
            'famille': 'Espace Famille "Fuji"',
            'groupe': 'Salon Groupe "Samouraï"',
            'traditionnel': 'Espace Traditionnel "Zen"'
        };
        return names[optionType] || optionType;
    }

    function handleFormSubmit(e) {
        e.preventDefault();
        
        // Récupérer les données du formulaire
        const formData = new FormData(customizationForm);
        
        // Mettre à jour l'état
        reservationState.nombrePersonnes = formData.get('nombre_personnes');
        reservationState.espace = formData.get('espace');
        reservationState.ambiance = formData.getAll('ambiance[]');
        reservationState.confort = formData.getAll('confort[]');
        reservationState.equipements = formData.getAll('equipements[]');
        reservationState.occasion = formData.get('occasion');
        
        // Valider le formulaire
        if (validateForm()) {
            showFeedback('Préférences enregistrées avec succès !');
            btnContinue.disabled = false;
            updatePreview();
        } else {
            showFeedback('Veuillez remplir les champs obligatoires', 'error');
        }
    }

    function validateForm() {
        if (!reservationState.nombrePersonnes) {
            return false;
        }
        return true;
    }

    function updatePreview() {
        let previewText = '';
        
        if (reservationState.typeTable) {
            previewText += `<strong>Type:</strong> ${getOptionName(reservationState.typeTable)}<br>`;
        }
        
        if (reservationState.nombrePersonnes) {
            previewText += `<strong>Personnes:</strong> ${reservationState.nombrePersonnes}<br>`;
        }
        
        if (reservationState.espace) {
            previewText += `<strong>Espace:</strong> ${getEspaceName(reservationState.espace)}<br>`;
        }
        
        if (reservationState.ambiance.length > 0) {
            previewText += `<strong>Ambiance:</strong> ${reservationState.ambiance.map(getAmbianceName).join(', ')}<br>`;
        }
        
        if (reservationState.occasion) {
            previewText += `<strong>Occasion:</strong> ${reservationState.occasion}<br>`;
        }
        
        selectionPreview.innerHTML = previewText || 'Aucune sélection pour le moment';
        
        // Activer/désactiver le bouton continuer
        btnContinue.disabled = !reservationState.nombrePersonnes;
    }

    function getEspaceName(espace) {
        const noms = {
            'salon': 'Salon Principal',
            'tatami': 'Espace Tatami',
            'intime': 'Coin Intime',
            'famille': 'Zone Famille',
            'privatif': 'Salon Privatif'
        };
        return noms[espace] || espace;
    }

    function getAmbianceName(ambiance) {
        const noms = {
            'musique': 'Musique Japonaise',
            'calme': 'Environnement Calme',
            'animee': 'Ambiance Animée',
            'live': 'Musique Live'
        };
        return noms[ambiance] || ambiance;
    }

    function proceedToDateTime() {
        if (!reservationState.nombrePersonnes) {
            showFeedback('Veuillez d\'abord sélectionner le nombre de personnes', 'error');
            return;
        }
        
        // Simuler la sélection de date/heure
        showDateTimeSelection();
    }

    function showDateTimeSelection() {
        // Créer un modal pour la sélection de date/heure
        const modal = document.createElement('div');
        modal.className = 'date-time-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <h3>📅 Choisissez la date et l'heure</h3>
                <div class="date-selection">
                    <label>Date:</label>
                    <input type="date" id="reservation-date" min="${getTomorrowDate()}">
                </div>
                <div class="time-selection">
                    <label>Heure:</label>
                    <select id="reservation-time">
                        <option value="19:00">19:00</option>
                        <option value="19:30">19:30</option>
                        <option value="20:00">20:00</option>
                        <option value="20:30">20:30</option>
                        <option value="21:00">21:00</option>
                        <option value="21:30">21:30</option>
                    </select>
                </div>
                <div class="modal-actions">
                    <button class="btn-confirm">🎌 CONFIRMER LA RÉSERVATION</button>
                    <button class="btn-cancel">❌ ANNULER</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Styles du modal
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        `;
        
        const modalContent = modal.querySelector('.modal-content');
        modalContent.style.cssText = `
            background: white;
            padding: 30px;
            border-radius: 15px;
            max-width: 400px;
            width: 90%;
            text-align: center;
        `;
        
        // Gestion des événements du modal
        modal.querySelector('.btn-confirm').addEventListener('click', confirmReservation);
        modal.querySelector('.btn-cancel').addEventListener('click', () => {
            document.body.removeChild(modal);
        });
        
        // Fermer en cliquant à l'extérieur
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }

    function getTomorrowDate() {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow.toISOString().split('T')[0];
    }

    function confirmReservation() {
        const date = document.getElementById('reservation-date').value;
        const time = document.getElementById('reservation-time').value;
        
        if (!date) {
            showFeedback('Veuillez sélectionner une date', 'error');
            return;
        }
        
        reservationState.date = date;
        reservationState.heure = time;
        
        // Fermer le modal
        document.querySelector('.date-time-modal').remove();
        
        // Afficher le récapitulatif final
        showReservationSummary();
    }

    function showReservationSummary() {
        const summary = `
            🎉 <strong>Réservation Confirmée !</strong><br><br>
            <strong>Votre expérience Donbori:</strong><br>
            • ${getOptionName(reservationState.typeTable)}<br>
            • ${reservationState.nombrePersonnes} personne(s)<br>
            • Le ${formatDate(reservationState.date)} à ${reservationState.heure}<br>
            • ${getEspaceName(reservationState.espace)}<br>
            ${reservationState.occasion ? `• Occasion: ${reservationState.occasion}<br>` : ''}
            <br>
            <em>Un email de confirmation vous a été envoyé.</em>
        `;
        
        selectionPreview.innerHTML = summary;
        selectionPreview.style.background = '#d4edda';
        selectionPreview.style.border = '2px solid #c3e6cb';
        selectionPreview.style.color = '#155724';
        
        showFeedback('Réservation confirmée avec succès ! 🎌');
        
        // Réinitialiser le formulaire après confirmation
        setTimeout(() => {
            resetReservation();
        }, 5000);
    }

    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    function quickReservation() {
        // Réinitialiser et passer en mode rapide
        resetReservation();
        reservationState.typeTable = 'standard';
        
        showDateTimeSelection();
    }

    function callAdvisor() {
        // Simuler un appel téléphonique
        const phoneNumber = '+223 270400530';
        showFeedback(`Appel en cours vers ${phoneNumber}...`);
        
        // En production, utiliser tel: lien
        // window.location.href = `tel:${phoneNumber}`;
    }

    function checkAvailability() {
        const selectedTime = timePicker.value;
        
        if (!selectedTime) {
            showFeedback('Veuillez sélectionner une heure', 'error');
            return;
        }
        
        // Simuler une vérification de disponibilité
        showFeedback('Vérification des disponibilités...');
        
        setTimeout(() => {
            const isAvailable = Math.random() > 0.3; // 70% de chance d'être disponible
            
            if (isAvailable) {
                availabilityResult.innerHTML = `
                    <div style="color: #155724; background: #d4edda; padding: 10px; border-radius: 5px;">
                        ✅ <strong>Disponible !</strong><br>
                        Table pour ${reservationState.nombrePersonnes || '2-4'} personnes à ${selectedTime}
                    </div>
                `;
                showFeedback('Créneau disponible !');
            } else {
                availabilityResult.innerHTML = `
                    <div style="color: #721c24; background: #f8d7da; padding: 10px; border-radius: 5px;">
                        ❌ <strong>Complet</strong><br>
                        Aucune table disponible à ${selectedTime}<br>
                        <small>Essayez une autre heure ou contactez-nous</small>
                    </div>
                `;
                showFeedback('Créneau indisponible', 'error');
            }
        }, 1500);
    }

    function resetReservation() {
        // Réinitialiser l'état
        reservationState = {
            typeTable: '',
            nombrePersonnes: '',
            espace: '',
            ambiance: [],
            confort: [],
            equipements: [],
            occasion: '',
            heure: ''
        };
        
        // Réinitialiser le formulaire
        customizationForm.reset();
        
        // Réinitialiser les cartes
        optionCards.forEach(card => {
            card.style.borderColor = '#e0e0e0';
            card.style.transform = 'translateY(0)';
        });
        
        // Réinitialiser l'aperçu
        updatePreview();
        btnContinue.disabled = true;
        
        // Réinitialiser les résultats de disponibilité
        availabilityResult.innerHTML = '';
    }

    function showFeedback(message, type = 'success') {
        // Créer un élément de feedback
        const feedback = document.createElement('div');
        feedback.className = `feedback ${type}`;
        feedback.textContent = message;
        feedback.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: bold;
            z-index: 1001;
            transition: all 0.3s ease;
            ${type === 'success' ? 'background: #28a745;' : 'background: #dc3545;'}
        `;
        
        document.body.appendChild(feedback);
        
        // Supprimer après 3 secondes
        setTimeout(() => {
            feedback.style.opacity = '0';
            feedback.style.transform = 'translateX(100px)';
            setTimeout(() => {
                if (feedback.parentNode) {
                    feedback.parentNode.removeChild(feedback);
                }
            }, 300);
        }, 3000);
    }

    function setupSmoothScrolling() {
        // Navigation fluide pour les ancres
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    // Gestion des erreurs
    window.addEventListener('error', function(e) {
        console.error('Erreur JavaScript:', e.error);
        showFeedback('Une erreur est survenue. Veuillez réessayer.', 'error');
    });

    // Exposer certaines fonctions globalement si nécessaire
    window.reservationSystem = {
        reset: resetReservation,
        getState: () => reservationState
    };
});