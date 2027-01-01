export function formatarMoeda(valor: number): string {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    })
};

export function formatCurrency(value: number | string): string {
    return Number(value).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}