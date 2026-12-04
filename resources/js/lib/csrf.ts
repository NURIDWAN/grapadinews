export function csrfHeader() {
    const token = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/);

    return {
        'X-XSRF-TOKEN': token ? decodeURIComponent(token[1]) : '',
    };
}
