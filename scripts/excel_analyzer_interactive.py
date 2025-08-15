import pandas as pd
import os
from pathlib import Path

def listar_arquivos_excel():
    """Lista todos os arquivos Excel no diretório atual"""
    arquivos_excel = []
    for arquivo in os.listdir('.'):
        if arquivo.endswith(('.xlsx', '.xls')):
            arquivos_excel.append(arquivo)
    return arquivos_excel

def escolher_arquivo():
    """Permite ao usuário escolher um arquivo Excel"""
    arquivos = listar_arquivos_excel()
    
    if not arquivos:
        print("Nenhum arquivo Excel encontrado no diretório atual.")
        nome_arquivo = input("Digite o caminho completo do arquivo Excel: ")
        return nome_arquivo
    
    print("Arquivos Excel encontrados:")
    for i, arquivo in enumerate(arquivos, 1):
        print(f"{i}. {arquivo}")
    
    while True:
        try:
            escolha = input(f"Escolha um arquivo (1-{len(arquivos)}) ou digite o caminho: ")
            
            # Se for um número, usa o arquivo da lista
            if escolha.isdigit():
                indice = int(escolha) - 1
                if 0 <= indice < len(arquivos):
                    return arquivos[indice]
                else:
                    print("Número inválido!")
            else:
                # Se não for número, assume que é um caminho
                return escolha
                
        except KeyboardInterrupt:
            print("\nOperação cancelada.")
            return None

def analisar_com_filtros(df, coluna_entrega, coluna_devolucao):
    """Análise mais detalhada com diferentes filtros"""
    
    def analisar_coluna_detalhada(serie, nome_coluna):
        # Limpa e padroniza os dados
        valores = serie.dropna().astype(str).str.upper().str.strip()
        
        # Diferentes padrões de busca
        tem_exato = (valores == 'TEM').sum()
        nao_tem_exato = (valores == 'NÃO TEM').sum()
        
        # Busca por conteúdo (caso tenha texto adicional)
        tem_contem = valores.str.contains('TEM', na=False).sum()
        nao_tem_contem = valores.str.contains('NÃO TEM', na=False).sum()
        
        # Valores únicos para análise
        valores_unicos = sorted(valores.unique())
        
        return {
            'nome': nome_coluna,
            'tem_exato': tem_exato,
            'nao_tem_exato': nao_tem_exato,
            'tem_contem': tem_contem,
            'nao_tem_contem': nao_tem_contem,
            'total': len(valores),
            'valores_unicos': valores_unicos,
            'valores_vazios': serie.isna().sum()
        }
    
    # Analisa ambas as colunas
    resultado_entrega = analisar_coluna_detalhada(df[coluna_entrega], coluna_entrega)
    resultado_devolucao = analisar_coluna_detalhada(df[coluna_devolucao], coluna_devolucao)
    
    return resultado_entrega, resultado_devolucao

def main_interactive():
    """Versão interativa do analisador"""
    print("="*70)
    print("SISTEMA INTERATIVO DE ANÁLISE DE PLANILHA EXCEL")
    print("="*70)
    print("Este sistema analisa as colunas:")
    print("• FISICO - TERMO DE ENTREGA")
    print("• FISICO - TERMO DE DEVOLUÇÃO")
    print("Contando ocorrências de 'TEM' e 'NÃO TEM'")
    print("-"*70)
    
    # Escolhe o arquivo
    arquivo = escolher_arquivo()
    if not arquivo:
        return
    
    try:
        # Lê o arquivo
        print(f"\nLendo arquivo: {arquivo}")
        df = pd.read_excel(arquivo)
        print(f"Arquivo carregado com sucesso! {len(df)} linhas encontradas.")
        
        # Verifica as colunas
        coluna_entrega = "FISICO - TERMO DE ENTREGA"
        coluna_devolucao = "FISICO - TERMO DE DEVOLUÇÃO"
        
        print(f"\nColunas disponíveis no arquivo:")
        for i, col in enumerate(df.columns, 1):
            print(f"{i:2d}. {col}")
        
        # Verifica se as colunas existem
        colunas_faltando = []
        if coluna_entrega not in df.columns:
            colunas_faltando.append(coluna_entrega)
        if coluna_devolucao not in df.columns:
            colunas_faltando.append(coluna_devolucao)
        
        if colunas_faltando:
            print(f"\nERRO: As seguintes colunas não foram encontradas:")
            for col in colunas_faltando:
                print(f"  • {col}")
            print("\nVerifique se os nomes das colunas estão corretos.")
            return
        
        # Executa a análise
        print(f"\nAnalisando dados...")
        resultado_entrega, resultado_devolucao = analisar_com_filtros(
            df, coluna_entrega, coluna_devolucao
        )
        
        # Exibe resultados detalhados
        print("\n" + "="*70)
        print("RESULTADOS DETALHADOS")
        print("="*70)
        
        for resultado in [resultado_entrega, resultado_devolucao]:
            print(f"\n📊 COLUNA: {resultado['nome']}")
            print(f"   Total de registros: {resultado['total']}")
            print(f"   Registros vazios: {resultado['valores_vazios']}")
            print(f"   'TEM' (exato): {resultado['tem_exato']}")
            print(f"   'NÃO TEM' (exato): {resultado['nao_tem_exato']}")
            print(f"   Contém 'TEM': {resultado['tem_contem']}")
            print(f"   Contém 'NÃO TEM': {resultado['nao_tem_contem']}")
            
            print(f"   Valores únicos encontrados:")
            for valor in resultado['valores_unicos'][:10]:  # Mostra apenas os primeiros 10
                print(f"     • '{valor}'")
            if len(resultado['valores_unicos']) > 10:
                print(f"     ... e mais {len(resultado['valores_unicos']) - 10} valores")
        
        # Resumo final
        print(f"\n" + "="*70)
        print("📈 RESUMO FINAL")
        print("="*70)
        total_tem = resultado_entrega['tem_exato'] + resultado_devolucao['tem_exato']
        total_nao_tem = resultado_entrega['nao_tem_exato'] + resultado_devolucao['nao_tem_exato']
        
        print(f"Total 'TEM' (ambas colunas): {total_tem}")
        print(f"Total 'NÃO TEM' (ambas colunas): {total_nao_tem}")
        print(f"Total de registros analisados: {resultado_entrega['total'] + resultado_devolucao['total']}")
        
        print(f"\n✅ Análise concluída com sucesso!")
        
    except Exception as e:
        print(f"\n❌ ERRO ao processar arquivo: {str(e)}")
        print("Verifique se o arquivo está no formato correto e não está aberto em outro programa.")

if __name__ == "__main__":
    main_interactive()
