class TinyLinkApp {
    constructor() {
        this.links = this.loadLinks();
        this.initEventListeners();
        this.renderLinks();
    }

    initEventListeners() {
        document.getElementById('linkForm').addEventListener('submit', e => this.handleFormSubmit(e));
        document.getElementById('searchInput').addEventListener('input', e => this.handleSearch(e));
    }

    handleFormSubmit(e) {
        e.preventDefault();
        const targetUrl = document.getElementById('targetUrl').value.trim();
        const customCode = document.getElementById('customCode').value.trim() || this.generateCode();

        if (!targetUrl) {
            alert('Please enter a valid URL');
            return;
        }

        if (this.links.find(link => link.code === customCode)) {
            alert('This code already exists. Please use a different one.');
            return;
        }

        const link = {
            code: customCode,
            targetUrl: targetUrl,
            clicks: 0,
            lastClicked: 'Never',
            shortUrl: `https://tinylink.example.com/${customCode}`
        };

        this.links.unshift(link);
        this.saveLinks();
        this.renderLinks();
        document.getElementById('linkForm').reset();
    }

    generateCode() {
        const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let code = '';
        for (let i = 0; i < 6; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return code;
    }

    handleSearch(e) {
        const query = e.target.value.toLowerCase();
        const rows = document.querySelectorAll('#linksBody tr:not(.no-data)');
        let visibleCount = 0;

        rows.forEach(row => {
            const code = row.querySelector('td:nth-child(1)').textContent.toLowerCase();
            const url = row.querySelector('td:nth-child(2)').textContent.toLowerCase();
            if (code.includes(query) || url.includes(query)) {
                row.style.display = '';
                visibleCount++;
            } else {
                row.style.display = 'none';
            }
        });

        if (visibleCount === 0 && this.links.length > 0) {
            const noDataRow = document.querySelector('#linksBody tr.no-data');
            if (noDataRow) noDataRow.style.display = '';
        }
    }

    renderLinks() {
        const tbody = document.getElementById('linksBody');
        tbody.innerHTML = '';

        if (this.links.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="no-data">No links created yet. Create your first short link above!</td></tr>';
            return;
        }

        this.links.forEach(link => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${link.code}</strong><br>
                <button class="btn-action" onclick="app.copyToClipboard('${link.shortUrl}')" style="margin-top:4px;background:transparent;border:none;color:#00bfff;cursor:pointer;padding:0;">Copy ${link.shortUrl}</button></td>
                <td>${link.targetUrl}</td>
                <td>${link.clicks}</td>
                <td>${link.lastClicked}</td>
                <td><button class="btn-action" onclick="app.deleteLink('${link.code}')">Delete</button></td>
            `;
            tbody.appendChild(tr);
        });
    }

    copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            alert('Copied to clipboard!');
        });
    }

    deleteLink(code) {
        if (confirm('Are you sure you want to delete this link?')) {
            this.links = this.links.filter(link => link.code !== code);
            this.saveLinks();
            this.renderLinks();
        }
    }

    saveLinks() {
        localStorage.setItem('tinyLinkData', JSON.stringify(this.links));
    }

    loadLinks() {
        const data = localStorage.getItem('tinyLinkData');
        return data ? JSON.parse(data) : [];
    }
}

const app = new TinyLinkApp();
