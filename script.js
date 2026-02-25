class GetGPT {
    constructor() {
        this.chatMessages = document.getElementById('chatMessages');
        this.messageInput = document.getElementById('messageInput');
        this.sendButton = document.getElementById('sendButton');
        this.loadingIndicator = document.getElementById('loadingIndicator');
        this.modelSelect = document.getElementById('modelSelect');
        this.refreshButton = document.getElementById('refreshModels');
        this.statusText = document.getElementById('statusText');
        this.modelInfo = document.getElementById('modelInfo');
        this.maxTokensInput = document.getElementById('maxTokens');
        this.temperatureInput = document.getElementById('temperature');
        this.tempValue = document.getElementById('tempValue');
        
        this.currentModel = 'llama3';
        this.isGenerating = false;
        
        this.initializeEventListeners();
        this.updateCurrentTime();
        this.checkServerStatus();
        this.loadModels();
    }
    
    initializeEventListeners() {
        // Send button click
        this.sendButton.addEventListener('click', () => this.sendMessage());
        
        // Enter key press (Shift+Enter for new line)
        this.messageInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        // Auto-resize textarea
        this.messageInput.addEventListener('input', () => {
            this.autoResizeTextarea();
        });
        
        // Model selection
        this.modelSelect.addEventListener('change', (e) => {
            this.changeModel(e.target.value);
        });
        
        // Refresh models
        this.refreshButton.addEventListener('click', () => {
            this.loadModels();
        });
        
        // Temperature slider
        this.temperatureInput.addEventListener('input', (e) => {
            this.tempValue.textContent = e.target.value;
        });
        
        // Input focus
        this.messageInput.addEventListener('focus', () => {
            this.messageInput.parentElement.style.borderColor = '#FFD700';
        });
        
        this.messageInput.addEventListener('blur', () => {
            if (!this.messageInput.value.trim()) {
                this.messageInput.parentElement.style.borderColor = '#333';
            }
        });
    }
    
    autoResizeTextarea() {
        this.messageInput.style.height = 'auto';
        this.messageInput.style.height = Math.min(this.messageInput.scrollHeight, 120) + 'px';
    }
    
    updateCurrentTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('ko-KR', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        const timeElements = document.querySelectorAll('.message-time');
        if (timeElements.length > 0) {
            timeElements[timeElements.length - 1].textContent = timeString;
        }
    }
    
    async checkServerStatus() {
        try {
            const response = await fetch('/status');
            const data = await response.json();
            
            this.statusText.textContent = data.ollama_connected ? 'Ollama 연결됨' : 'Ollama 연결 안됨';
            this.modelInfo.textContent = `Model: ${data.current_model}`;
            
            if (data.ollama_connected) {
                this.statusText.style.color = '#FFD700';
            } else {
                this.statusText.style.color = '#ff6b6b';
            }
        } catch (error) {
            this.statusText.textContent = '서버 연결 실패';
            this.statusText.style.color = '#ff6b6b';
        }
    }
    
    async loadModels() {
        try {
            const response = await fetch('/models');
            const data = await response.json();
            
            if (data.status === 'success') {
                this.populateModelSelect(data.available_models);
                this.currentModel = data.current_model;
                this.modelSelect.value = this.currentModel;
            }
        } catch (error) {
            console.error('모델 목록 로드 실패:', error);
        }
    }
    
    populateModelSelect(models) {
        this.modelSelect.innerHTML = '';
        
        models.forEach(model => {
            const option = document.createElement('option');
            option.value = model;
            option.textContent = model;
            this.modelSelect.appendChild(option);
        });
    }
    
    async changeModel(modelName) {
        try {
            const response = await fetch('/models/change', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ model: modelName })
            });
            
            const data = await response.json();
            
            if (data.status === 'success') {
                this.currentModel = modelName;
                this.modelInfo.textContent = `Model: ${modelName}`;
                this.addSystemMessage(`모델이 ${modelName}로 변경되었습니다.`);
            } else {
                this.addSystemMessage(`모델 변경 실패: ${data.message}`);
            }
        } catch (error) {
            this.addSystemMessage(`모델 변경 오류: ${error.message}`);
        }
    }
    
    async sendMessage() {
        const message = this.messageInput.value.trim();
        if (!message || this.isGenerating) return;
        
        // Add user message to chat
        this.addMessage(message, 'user');
        
        // Clear input and disable send button
        this.messageInput.value = '';
        this.messageInput.style.height = 'auto';
        this.sendButton.disabled = true;
        this.isGenerating = true;
        
        // Show loading indicator
        this.showLoading();
        
        try {
            // Send message to backend
            const response = await this.sendToBackend(message);
            
            // Hide loading indicator
            this.hideLoading();
            
            // Add bot response to chat
            this.addMessage(response, 'bot');
            
        } catch (error) {
            console.error('Error sending message:', error);
            this.hideLoading();
            this.addMessage(`오류가 발생했습니다: ${error.message}`, 'bot');
        } finally {
            // Re-enable send button
            this.sendButton.disabled = false;
            this.isGenerating = false;
            this.messageInput.focus();
        }
    }
    
    addMessage(content, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        messageContent.textContent = content;
        
        const messageTime = document.createElement('div');
        messageTime.className = 'message-time';
        messageTime.textContent = new Date().toLocaleTimeString('ko-KR', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        messageDiv.appendChild(messageContent);
        messageDiv.appendChild(messageTime);
        
        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }
    
    addSystemMessage(content) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message bot-message';
        messageDiv.style.opacity = '0.7';
        
        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        messageContent.textContent = `[시스템] ${content}`;
        
        messageDiv.appendChild(messageContent);
        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }
    
    async sendToBackend(message) {
        const response = await fetch('/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                prompt: message,
                model: this.currentModel,
                max_tokens: parseInt(this.maxTokensInput.value),
                temperature: parseFloat(this.temperatureInput.value)
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        return data.response;
    }
    
    showLoading() {
        this.loadingIndicator.style.display = 'block';
    }
    
    hideLoading() {
        this.loadingIndicator.style.display = 'none';
    }
    
    scrollToBottom() {
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }
}

// Initialize the chat when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new GetGPT();
});