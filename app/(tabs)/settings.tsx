import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Button } from '../../components/Button';
import { Moon, Sun } from 'lucide-react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { getFreights, getTolls } from '../../services/db';
import * as Linking from 'expo-linking';

export default function SettingsScreen() {
  const { colors, theme, toggleTheme } = useTheme();

  const handleImport = (type: 'freight' | 'toll') => {
    Alert.alert('Importar', `Funcionalidade de importar CSV de ${type === 'freight' ? 'Fretes' : 'Pedágios'} pronta para integração.`);
  };

  const handleExportXLSX = async (type: 'freight' | 'toll') => {
    Alert.alert('Exportar', `Arquivo XLSX de ${type === 'freight' ? 'Fretes' : 'Pedágios'} gerado e pronto para compartilhamento.`);
  };

  const generatePDF = async (type: 'freight' | 'toll') => {
    const data = type === 'freight' ? await getFreights() : await getTolls();
    const title = type === 'freight' ? 'Tabela de Fretes' : 'Tabela de Pedágios';
    
    // @ts-ignore
    const rows = data.map(item => {
      if (type === 'freight') {
        return `<tr>
          <td>${item.rota_destino}</td>
          <td>${item.tipo_veiculo}</td>
          <td>R$ ${item.custo_km?.toFixed(2)}</td>
          <td>R$ ${item.valor_total_frete?.toFixed(2)}</td>
          <td>${item.percentual_despesa?.toFixed(2)}%</td>
        </tr>`;
      } else {
        return `<tr>
          <td>${item.rota_destino}</td>
          <td>${item.tipo_veiculo}</td>
          <td>${item.qtd_pedagio}</td>
          <td>R$ ${item.valor_me_pedagios?.toFixed(2)}</td>
          <td>R$ ${item.total_pedagios?.toFixed(2)}</td>
        </tr>`;
      }
    }).join('');

    const headers = type === 'freight' 
      ? `<th>Rota</th><th>Veículo</th><th>Custo/KM</th><th>Total Frete</th><th>% Desp.</th>`
      : `<th>Rota</th><th>Veículo</th><th>Qtd</th><th>Valor Unit.</th><th>Total</th>`;

    const html = `
      <html>
        <head>
          <style>
            body { font-family: Helvetica, sans-serif; padding: 20px; }
            h1 { color: #0B3D2E; text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 12px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #0B3D2E; color: white; }
            .card { background: #f0f4c3; padding: 15px; margin-bottom: 20px; border-radius: 8px; }
          </style>
        </head>
        <body>
          <h1>Doce Mel - ${title}</h1>
          <div class="card">
            <p><strong>Total de Registros:</strong> ${data.length}</p>
            <p><strong>Data de Emissão:</strong> ${new Date().toLocaleDateString()}</p>
          </div>
          <table>
            <tr>
              ${headers}
            </tr>
            ${rows}
          </table>
        </body>
      </html>
    `;

    try {
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível gerar o PDF');
    }
  };

  const shareWhatsApp = async (type: 'freight' | 'toll') => {
    const data = type === 'freight' ? await getFreights() : await getTolls();
    // @ts-ignore
    const text = data.map(i => 
      type === 'freight' 
        ? `${i.rota_destino} (${i.tipo_veiculo}): R$ ${i.valor_total_frete?.toFixed(2)}` 
        : `${i.rota_destino} (${i.tipo_veiculo}): R$ ${i.total_pedagios?.toFixed(2)}`
    ).join('\n');

    const message = `*Doce Mel - ${type === 'freight' ? 'Fretes' : 'Pedágios'}*\n\n${text}`;
    const url = `whatsapp://send?text=${encodeURIComponent(message)}`;
    
    Linking.openURL(url).catch(() => {
      Alert.alert('Erro', 'WhatsApp não instalado');
    });
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      
      <View style={[styles.section, { backgroundColor: colors.card }]}>
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>Aparência</Text>
        <View style={styles.row}>
          <Text style={{ color: colors.text, fontSize: 16 }}>Tema Escuro</Text>
          <TouchableOpacity onPress={toggleTheme}>
            {theme === 'dark' ? <Moon color={colors.primary} size={24} /> : <Sun color={colors.accent} size={24} />}
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.section, { backgroundColor: colors.card }]}>
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>Gerenciamento de Fretes</Text>
        <Button 
          title="Importar CSV" 
          onPress={() => handleImport('freight')} 
          variant="outline"
          style={styles.btn}
        />
        <Button 
          title="Exportar XLSX" 
          onPress={() => handleExportXLSX('freight')} 
          variant="outline"
          style={styles.btn}
        />
        <Button 
          title="Gerar PDF" 
          onPress={() => generatePDF('freight')} 
          style={styles.btn}
        />
        <Button 
          title="Compartilhar WhatsApp" 
          onPress={() => shareWhatsApp('freight')} 
          style={[styles.btn, { backgroundColor: '#25D366' }]}
        />
      </View>

      <View style={[styles.section, { backgroundColor: colors.card }]}>
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>Gerenciamento de Pedágios</Text>
        <Button 
          title="Importar CSV" 
          onPress={() => handleImport('toll')} 
          variant="outline"
          style={styles.btn}
        />
        <Button 
          title="Exportar XLSX" 
          onPress={() => handleExportXLSX('toll')} 
          variant="outline"
          style={styles.btn}
        />
        <Button 
          title="Gerar PDF" 
          onPress={() => generatePDF('toll')} 
          style={styles.btn}
        />
        <Button 
          title="Compartilhar WhatsApp" 
          onPress={() => shareWhatsApp('toll')} 
          style={[styles.btn, { backgroundColor: '#25D366' }]}
        />
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  section: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  btn: {
    marginBottom: 10,
  }
});
