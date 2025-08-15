import pandas as pd
import os
from collections import Counter

def analyze_excel_file(file_path):
    """
    Analisa um arquivo Excel e conta ocorrências de 'TEM' e 'NÃO TEM' 
    nas colunas especificadas.
    """
    try:
        # Lê o arquivo Excel
        print(f"Lendo arquivo: {file_path}")
        df = pd.read_excel(file_path)
        
        # Define os nomes das colunas a serem analisadas
        coluna_entrega = "FISICO - TERMO DE ENTREGA"
        coluna_devolucao = "FISICO - TERMO DE DEVOLUÇÃO"
        
        # Verifica se as colunas existem
        colunas_existentes = df.columns.tolist()
        print(f"Colunas encontradas no arquivo: {colunas_existentes}")
        
        if coluna_entrega not in df.columns:
            print(f"ERRO: Coluna '{coluna_entrega}' não encontrada!")
            return None
            
        if coluna_devolucao not in df.columns:
            print(f"ERRO: Coluna '{coluna_devolucao}' não encontrada!")
            return None
        
        # Função para contar ocorrências
        def contar_ocorrencias(serie, nome_coluna):
            # Remove valores nulos e converte para string
            valores = serie.dropna().astype(str).str.upper().str.strip()
            
            # Conta ocorrências
            tem_count = valores.str.contains('TEM', na=False).sum()
            nao_tem_count = valores.str.contains('NÃO TEM', na=False).sum()
            
            # Valores únicos para debug
            valores_unicos = valores.unique()
            
            return {
                'coluna': nome_coluna,
                'tem': tem_count,
                'nao_tem': nao_tem_count,
                'total_registros': len(valores),
                'valores_unicos': valores_unicos
            }
        
        # Analisa cada coluna
        resultado_entrega = contar_ocorrencias(df[coluna_entrega], coluna_entrega)
        resultado_devolucao = contar_ocorrencias(df[coluna_devolucao], coluna_devolucao)
        
        # Exibe resultados
        print("\n" + "="*60)
        print("RESULTADOS DA ANÁLISE")
        print("="*60)
        
        for resultado in [resultado_entrega, resultado_devolucao]:
            print(f"\nColuna: {resultado['coluna']}")
            print(f"  • TEM: {resultado['tem']} ocorrências")
            print(f"  • NÃO TEM: {resultado['nao_tem']} ocorrências")
            print(f"  • Total de registros: {resultado['total_registros']}")
            print(f"  • Valores únicos encontrados: {list(resultado['valores_unicos'])}")
        
        # Resumo geral
        print(f"\n" + "="*60)
        print("RESUMO GERAL")
        print("="*60)
        print(f"Total TEM (ambas colunas): {resultado_entrega['tem'] + resultado_devolucao['tem']}")
        print(f"Total NÃO TEM (ambas colunas): {resultado_entrega['nao_tem'] + resultado_devolucao['nao_tem']}")
        
        return {
            'entrega': resultado_entrega,
            'devolucao': resultado_devolucao
        }
        
    except FileNotFoundError:
        print(f"ERRO: Arquivo '{file_path}' não encontrado!")
        return None
    except Exception as e:
        print(f"ERRO ao processar arquivo: {str(e)}")
        return None

def main():
    """
    Função principal - você pode modificar o caminho do arquivo aqui
    """
    # MODIFIQUE ESTE CAMINHO para apontar para seu arquivo Excel
    arquivo_excel = "planilha.xlsx"  # Coloque o nome do seu arquivo aqui
    
    print("Sistema de Análise de Planilha Excel")
    print("Procurando por ocorrências de 'TEM' e 'NÃO TEM'")
    print("Colunas analisadas:")
    print("  - FISICO - TERMO DE ENTREGA")
    print("  - FISICO - TERMO DE DEVOLUÇÃO")
    print("-" * 50)
    
    # Verifica se o arquivo existe
    if not os.path.exists(arquivo_excel):
        print(f"Arquivo '{arquivo_excel}' não encontrado no diretório atual.")
        print("Por favor, coloque seu arquivo Excel no mesmo diretório deste script.")
        print("Ou modifique a variável 'arquivo_excel' com o caminho correto.")
        return
    
    # Executa a análise
    resultados = analyze_excel_file(arquivo_excel)
    
    if resultados:
        print("\nAnálise concluída com sucesso!")
    else:
        print("\nFalha na análise. Verifique os erros acima.")

if __name__ == "__main__":
    main()
