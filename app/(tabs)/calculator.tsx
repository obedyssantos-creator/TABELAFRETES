import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Modal, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { getVehicleTypesForCalculator } from '../../services/db';
import { Picker } from '@react-native-picker/picker';
import { X } from 'lucide-react-native';

export default function CalculatorScreen() {
  const { colors, theme } = useTheme();
  
  // State for Lists
  const [vehicleTypes, setVehicleTypes] = useState<any[]>([]);
  
  // Form State
  const [selectedVehicle, setSelectedVehicle] = useState<any>(null);
  const [kmOut, setKmOut] = useState('');
  const [returnEmpty, setReturnEmpty] = useState<'Sim' | 'Não'>('Não');
  const [kmReturn, setKmReturn] = useState('');
  const [cargoValue, setCargoValue] = useState('');
  
  // Tolls Logic
  const [showTollModal, setShowTollModal] = useState(false);
  const [tolls, setTolls] = useState<{qty: number, value: number}[]>([]);
  const [currentTollQty, setCurrentTollQty] = useState('');
  const [currentTollValue, setCurrentTollValue] = useState('');
  const [tollStep, setTollStep] = useState<'input' | 'confirm'>('input');

  // Computed Values
  const kmValueOut = selectedVehicle ? selectedVehicle.km_value : 0;
  const freightOutValue = (parseFloat(kmOut) || 0) * kmValueOut;
  
  const kmValueReturn = selectedVehicle ? selectedVehicle.km_value : 0; 
  const freightReturnValue = returnEmpty === 'Sim' 
    ? (parseFloat(kmReturn) || 0) * kmValueReturn
    : freightOutValue;

  const totalTolls = tolls.reduce((acc, curr) => acc + (curr.qty * curr.value), 0);
  const totalFreight = freightOutValue + freightReturnValue + totalTolls;
  
  const freightExpensePercent = cargoValue && parseFloat(cargoValue) > 0 
    ? (totalFreight / parseFloat(cargoValue)) * 100 
    : 0;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const vehicles = await getVehicleTypesForCalculator();
      // @ts-ignore
      setVehicleTypes(vehicles);
      if (vehicles.length > 0) {
        // @ts-ignore
        setSelectedVehicle(vehicles[0]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddToll = () => {
    if (!currentTollQty || !currentTollValue) {
      Alert.alert('Erro', 'Preencha quantidade e valor');
      return;
    }
    
    const newToll = {
      qty: parseFloat(currentTollQty),
      value: parseFloat(currentTollValue)
    };
    
    setTolls([...tolls, newToll]);
    setTollStep('confirm');
  };

  const handleMoreTolls = (more: boolean) => {
    if (more) {
      setCurrentTollQty('');
      setCurrentTollValue('');
      setTollStep('input');
    } else {
      setShowTollModal(false);
      setCurrentTollQty('');
      setCurrentTollValue('');
      setTollStep('input');
    }
  };

  const startTollProcess = (hasTolls: boolean) => {
    if (hasTolls) {
      setTolls([]); // Reset tolls for new calculation
      setShowTollModal(true);
    } else {
      setTolls([]);
    }
  };

  const getExpenseColor = () => {
    if (freightExpensePercent < 4) return colors.success;
    if (freightExpensePercent <= 6) return colors.warning;
    return colors.error;
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>Dados da Viagem</Text>
        
        <Text style={[styles.label, { color: colors.textSecondary }]}>Tipo de Veículo</Text>
        <View style={[styles.pickerContainer, { borderColor: colors.border }]}>
          <Picker
            selectedValue={selectedVehicle}
            onValueChange={(itemValue) => setSelectedVehicle(itemValue)}
            style={{ color: colors.text }}
            dropdownIconColor={colors.text}
          >
            {vehicleTypes.map((v, index) => (
              <Picker.Item key={index} label={`${v.tipo_veiculo} (Méd: R$ ${v.km_value.toFixed(2)}/km)`} value={v} />
            ))}
          </Picker>
        </View>

        <Input 
          label="Km Saída" 
          keyboardType="numeric" 
          value={kmOut} 
          onChangeText={setKmOut} 
          placeholder="0"
        />

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Valor Km</Text>
            <Text style={[styles.readOnlyValue, { color: colors.text }]}>
              R$ {kmValueOut.toFixed(2)}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Frete Saída</Text>
            <Text style={[styles.readOnlyValue, { color: colors.primary, fontWeight: 'bold' }]}>
              R$ {freightOutValue.toFixed(2)}
            </Text>
          </View>
        </View>

        <Text style={[styles.label, { color: colors.textSecondary, marginTop: 16 }]}>Retorno Vazio?</Text>
        <View style={[styles.pickerContainer, { borderColor: colors.border }]}>
          <Picker
            selectedValue={returnEmpty}
            onValueChange={(val) => setReturnEmpty(val)}
            style={{ color: colors.text }}
            dropdownIconColor={colors.text}
          >
            <Picker.Item label="Não" value="Não" />
            <Picker.Item label="Sim" value="Sim" />
          </Picker>
        </View>

        {returnEmpty === 'Sim' && (
          <>
            <Input 
              label="Km Retorno" 
              keyboardType="numeric" 
              value={kmReturn} 
              onChangeText={setKmReturn} 
              placeholder="0"
            />
            <View style={styles.row}>
               <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Valor Km Vazio</Text>
                <Text style={[styles.readOnlyValue, { color: colors.text }]}>
                  R$ {kmValueReturn.toFixed(2)}
                </Text>
              </View>
            </View>
          </>
        )}

        <View style={styles.row}>
           <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Frete Retorno</Text>
            <Text style={[styles.readOnlyValue, { color: colors.primary, fontWeight: 'bold' }]}>
              R$ {freightReturnValue.toFixed(2)}
            </Text>
          </View>
        </View>

        <Text style={[styles.label, { color: colors.textSecondary, marginTop: 16 }]}>Roteiro possui pedágios?</Text>
        <View style={styles.row}>
          <Button 
            title="Sim" 
            onPress={() => startTollProcess(true)} 
            variant="outline" 
            style={{ flex: 1, marginRight: 8 }} 
          />
          <Button 
            title="Não" 
            onPress={() => startTollProcess(false)} 
            variant="outline" 
            style={{ flex: 1, marginLeft: 8 }} 
          />
        </View>
        {tolls.length > 0 && (
           <Text style={[styles.infoText, { color: colors.textSecondary }]}>
             {tolls.length} pedágios adicionados (Total: R$ {totalTolls.toFixed(2)})
           </Text>
        )}

        <View style={styles.divider} />

        <View style={[styles.resultContainer, { backgroundColor: colors.background }]}>
          <Text style={[styles.resultLabel, { color: colors.textSecondary }]}>VALOR TOTAL DO FRETE</Text>
          <Text style={[styles.resultValue, { color: colors.primary }]}>
            R$ {totalFreight.toFixed(2)}
          </Text>
        </View>

        <Input 
          label="Valor da Carga (R$)" 
          keyboardType="numeric" 
          value={cargoValue} 
          onChangeText={setCargoValue} 
          placeholder="0.00"
          style={{ marginTop: 16 }}
        />

        {cargoValue ? (
          <View style={[styles.expenseCard, { backgroundColor: getExpenseColor() }]}>
            <Text style={styles.expenseLabel}>Despesa de Frete</Text>
            <Text style={styles.expenseValue}>{freightExpensePercent.toFixed(2)}%</Text>
          </View>
        ) : null}

      </View>

      {/* Toll Modal */}
      <Modal visible={showTollModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.primary }]}>
              {tollStep === 'input' ? 'Adicionar Pedágio' : 'Continuar?'}
            </Text>

            {tollStep === 'input' ? (
              <>
                <Input 
                  label={`Quantidade Pedágio ${tolls.length + 1}`}
                  keyboardType="numeric"
                  value={currentTollQty}
                  onChangeText={setCurrentTollQty}
                />
                <Input 
                  label={`Valor Pedágio ${tolls.length + 1}`}
                  keyboardType="numeric"
                  value={currentTollValue}
                  onChangeText={setCurrentTollValue}
                />
                <Button title="Adicionar" onPress={handleAddToll} />
              </>
            ) : (
              <>
                <Text style={[styles.modalText, { color: colors.text }]}>
                  Deseja incluir mais Pedágios?
                </Text>
                <View style={styles.row}>
                  <Button 
                    title="Sim" 
                    onPress={() => handleMoreTolls(true)} 
                    style={{ flex: 1, marginRight: 8 }} 
                  />
                  <Button 
                    title="Não" 
                    variant="secondary"
                    onPress={() => handleMoreTolls(false)} 
                    style={{ flex: 1, marginLeft: 8 }} 
                  />
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 16,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  readOnlyValue: {
    fontSize: 18,
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 20,
  },
  resultContainer: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  resultLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  resultValue: {
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 8,
  },
  expenseCard: {
    marginTop: 20,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  expenseLabel: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  expenseValue: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 20,
    padding: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalText: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 24,
  },
  infoText: {
    fontSize: 14,
    fontStyle: 'italic',
    marginTop: 8,
    textAlign: 'center'
  }
});
