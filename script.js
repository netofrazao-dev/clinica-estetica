// script.js
document.addEventListener('DOMContentLoaded', () => {
    /* ==========================
       1. MENU MOBILE (HAMBÚRGUER)
       ========================== */
    const body = document.body;
    const navToggle = document.querySelector('.nav-toggle');
    const mainNav = document.querySelector('.main-nav');

    if (navToggle && mainNav) {
        navToggle.addEventListener('click', () => {
            body.classList.toggle('nav-open');
        });

        // Fecha o menu ao clicar em um link (no mobile)
        mainNav.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', () => {
                body.classList.remove('nav-open');
            });
        });
    }

    /* ==========================
       2. SCROLL SUAVE PARA ÂNCORAS
       ========================== */
    const internalLinks = document.querySelectorAll('a[href^="#"]');

    internalLinks.forEach(link => {
        link.addEventListener('click', event => {
            const href = link.getAttribute('href');
            if (href.length > 1) { // desconsidera só "#"
                const target = document.querySelector(href);
                if (target) {
                    event.preventDefault();
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });

    /* ====================================
       3. DESTACAR ITEM DO MENU CONFORME ÁREA
       ==================================== */
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.main-nav a[href^="#"]');

    function onScrollHighlightMenu() {
        const scrollPos = window.scrollY || window.pageYOffset;
        const offset = 120; // margem para considerar a área "ativa"

        let currentId = null;

        sections.forEach(section => {
            const top = section.offsetTop - offset;
            const bottom = top + section.offsetHeight;
            if (scrollPos >= top && scrollPos < bottom) {
                currentId = section.id;
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            const href = link.getAttribute('href');
            if (href === `#${currentId}`) {
                link.classList.add('active');
            }
        });
    }

    window.addEventListener('scroll', onScrollHighlightMenu);
    onScrollHighlightMenu(); // chama uma vez ao carregar

    /* ==========================
       4. MÁSCARA DE TELEFONE
       ========================== */
    const telInput = document.querySelector('#telefone, #phone, #campo-telefone'); 
    // ajuste o seletor acima se o ID do telefone for diferente

    function aplicarMascaraTelefone(value) {
        if (!value) return '';
        let v = value.replace(/\D/g, '');

        if (v.length > 11) v = v.slice(0, 11);

        if (v.length <= 10) {
            // (99) 9999-9999
            v = v.replace(/^(\d{2})(\d)/, '($1) $2');
            v = v.replace(/(\d{4})(\d)/, '$1-$2');
        } else {
            // (99) 99999-9999
            v = v.replace(/^(\d{2})(\d)/, '($1) $2');
            v = v.replace(/(\d{5})(\d)/, '$1-$2');
        }
        return v;
    }

    if (telInput) {
        telInput.addEventListener('input', (e) => {
            const cursor = e.target.selectionStart;
            const valueBefore = e.target.value;
            e.target.value = aplicarMascaraTelefone(e.target.value);

            // tenta manter o cursor em posição "razoável"
            const diff = e.target.value.length - valueBefore.length;
            e.target.setSelectionRange(cursor + diff, cursor + diff);
        });

        // Garante formato ao perder o foco
        telInput.addEventListener('blur', (e) => {
            e.target.value = aplicarMascaraTelefone(e.target.value);
        });
    }

    /* ==========================
       5. VALIDAÇÃO DO FORMULÁRIO
       ========================== */
    const form = document.getElementById('form-agendamento');

    if (form) {
        form.addEventListener('submit', (event) => {
            const nome = form.querySelector('#nome');
            const telefone = form.querySelector('#telefone, #phone, #campo-telefone');
            const email = form.querySelector('#email');
            const servico = form.querySelector('#servico');
            const data = form.querySelector('#data');
            const hora = form.querySelector('#hora');
            const mensagem = form.querySelector('#mensagem');

            let erros = [];

            // Nome
            if (nome && nome.value.trim().length < 3) {
                erros.push('Informe um nome válido (mínimo 3 caracteres).');
            }

            // Telefone
            if (telefone) {
                const telLimpo = telefone.value.replace(/\D/g, '');
                if (telLimpo.length < 10) {
                    erros.push('Informe um telefone válido com DDD.');
                }
            }

            // E-mail (opcional ou obrigatório? aqui vou tratar como opcional, mas se preencher, validar formato)
            if (email && email.value.trim() !== '') {
                const emailVal = email.value.trim();
                const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!regexEmail.test(emailVal)) {
                    erros.push('Informe um e-mail válido ou deixe o campo em branco.');
                }
            }

            // Serviço
            if (servico && (!servico.value || servico.value === '')) {
                erros.push('Selecione um serviço.');
            }

            // Data
            if (data && !data.value) {
                erros.push('Selecione uma data para o atendimento.');
            }

            // Hora
            if (hora && !hora.value) {
                erros.push('Selecione um horário.');
            }

            // Mensagem (se quiser obrigatória, descomente)
            // if (mensagem && mensagem.value.trim().length < 10) {
            //     erros.push('Descreva brevemente sua necessidade na mensagem (mínimo 10 caracteres).');
            // }

            if (erros.length > 0) {
                event.preventDefault();
                alert('Por favor, corrija os seguintes campos:\n\n- ' + erros.join('\n- '));
            } else {
                // Aqui você pode:
                // - deixar o form enviar normal (HTML)
                // - ou usar fetch/AJAX para enviar para uma API
                // Por padrão, vou deixar enviar normalmente.
            }
        });
    }

    /* ======================================
       6. BOTÕES "AGENDAR" DOS CARDS DE SERVIÇO
       ====================================== */
    const botoesAgendar = document.querySelectorAll('.btn-agendar, .btn-agendar-card');

    botoesAgendar.forEach(botao => {
        botao.addEventListener('click', (event) => {
            event.preventDefault();

            const servicoSelecionado = botao.getAttribute('data-servico');
            const selectServico = document.getElementById('servico');
            const formAgendamento = document.getElementById('form-agendamento');

            if (selectServico && servicoSelecionado) {
                // tenta selecionar a opção do select com o mesmo texto ou value
                let optionEncontrada = false;

                Array.from(selectServico.options).forEach(option => {
                    if (
                        option.value.toLowerCase() === servicoSelecionado.toLowerCase() ||
                        option.textContent.toLowerCase() === servicoSelecionado.toLowerCase()
                    ) {
                        selectServico.value = option.value;
                        optionEncontrada = true;
                    }
                });

                // Se não encontrar, ainda assim preenche com o valor direto
                if (!optionEncontrada) {
                    selectServico.value = servicoSelecionado;
                }
            }

            if (formAgendamento) {
                formAgendamento.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                formAgendamento.classList.add('form-destaque');

                // remove o destaque depois de alguns segundos (caso você use uma animação no CSS)
                setTimeout(() => {
                    formAgendamento.classList.remove('form-destaque');
                }, 2500);
            }
        });
    });

    /* ==========================
       7. ANO ATUAL NO RODAPÉ
       ========================== */
    const anoSpan = document.getElementById('ano-atual');
    if (anoSpan) {
        anoSpan.textContent = new Date().getFullYear();
    }
});