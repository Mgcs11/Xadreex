historico = []

def ler_numero(mensagem):
    while True:
        try:
            return float(input(mensagem))
        except ValueError:
            print("Erro: digite um número válido.")

print("Bem-vindo à calculadora!")

while True:
    print("\n" + "=" * 35)
    print("1 - Somar")
    print("2 - Subtrair")
    print("3 - Multiplicar")
    print("4 - Dividir")
    print("5 - Mostrar histórico")
    print("0 - Sair")
    print("=" * 35)

    operacao = input("Escolha uma opção: ").strip()

    if operacao == "0":
        print("Calculadora encerrada.")
        break

    if operacao == "5":
        if not historico:
            print("Nenhuma operação realizada.")
        else:
            print("\nHistórico:")
            for indice, operacao_realizada in enumerate(historico, start=1):
                print(f"{indice}. {operacao_realizada}")
        continue

    if operacao not in ("1", "2", "3", "4"):
        print("Operação inválida!")
        continue

    numero_1 = ler_numero("Digite o primeiro número: ")
    numero_2 = ler_numero("Digite o segundo número: ")

    if operacao == "1":
        resultado = numero_1 + numero_2
        expressao = f"{numero_1} + {numero_2}"

    elif operacao == "2":
        resultado = numero_1 - numero_2
        expressao = f"{numero_1} - {numero_2}"

    elif operacao == "3":
        resultado = numero_1 * numero_2
        expressao = f"{numero_1} × {numero_2}"

    else:
        if numero_2 == 0:
            print("Erro: não é possível dividir por zero.")
            continue

        resultado = numero_1 / numero_2
        expressao = f"{numero_1} / {numero_2}"

    registro = f"{expressao} = {resultado:.2f}"
    historico.append(registro)
    print(f"\nResultado: {registro}")