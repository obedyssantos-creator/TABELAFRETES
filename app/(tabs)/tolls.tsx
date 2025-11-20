import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, Modal, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { getTolls, addToll, updateToll, deleteToll } from '../../services/db';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Plus, Edit2, Trash2, X } from 'lucide-react-native';
import { useFocusEffect } from 'expo-router';

export default function TollsScreen() {
  const { colors } = useTheme();
  const [tolls, setTolls] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  const [formData, setFormData] = useState({
    rota_destino: '',
    tipo_veiculo: '',
    qtd_pedagio: '',
    valor_me_pedagios: '',
    qtd_pedagio2: '',
    valor_me_pedagios2: '',
    total_pedagios: ''
  });

  const loadData = async () => {
    const data = await getTolls();
    // @ts-ignore
    setTolls(data);
  };

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const handleChange = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    if (!formData.rota_destino) {
      Alert.alert('Erro', 'Rota é obrigatória');
      return;
    }

    const payload = {
      rota_destino: formData.rota_destino,
      tipo_veiculo: formData.tipo_veiculo,
      qtd_pedagio: parseInt(formData.qtd_pedagio) || 0,
      valor_me_pedagios: parseFloat(formData.valor_me_pedagios) || 0,
      qtd_pedagio2: parseInt(formData.qtd_pedagio2) || 0,
      valor_me_pedagios2: parseFloat(formData.valor_me_pedagios2) || 0,
      total_pedagios: parseFloat(formData.total_pedagios) || 0,
    };

    if (editingItem) {
      await updateToll(editingItem.id, payload);
    } else {
      await addToll(payload);
    }
    
    setModalVisible(false);
    resetForm();
    loadData();
  };

  const handleDelete = (id: number) => {
    Alert.alert('Confirmar', 'Deseja excluir este pedágio?', [
      { text: 'Não', style: 'cancel' },
      { text: 'Sim', onPress: async () => {
          await deleteToll(id);
          loadData();
        } 
      }
    ]);
  };

  const openEdit = (item: any) => {
    setEditingItem(item);
    setFormData({
      rota_destino: item.rota_destino,
      tipo_veiculo: item.tipo_veiculo,
      qtd_pedagio: item.qtd_pedagio?.toString() || '',
      valor_me_pedagios: item.valor_me_pedagios?.toString() || '',
      qtd_pedagio2: item.qtd_pedagio2?.toString() || '',
      valor_me_pedagios2: item.valor_me_pedagios2?.toString() || '',
      total_pedagios: item.total_pedagios?.toString() || ''
    });
    setModalVisible(true);
  };

  const resetForm = () => {
    setEditingItem(null);
    setFormData({
      rota_destino: '', tipo_veiculo: '', qtd_pedagio: '', valor_me_pedagios: '',
      qtd_pedagio2: '', valor_me_pedagios2: '', total_pedagios: ''
    });
  };

  const renderHeader = () => (
    <View style={[styles.row, styles.headerRow, { backgroundColor: colors.primary }]}>
      <Text style={[styles.cell, styles.headerCell]}>Rota</Text>
      <Text style={[styles.cell, styles.headerCell]}>Veículo</Text>
      <Text style={[styles.cell, styles.headerCell]}>Total</Text>
      <Text style={[styles.cell, styles.headerCell]}>Ações</Text>
    </View>
  );

  const renderItem = ({ item }: any) => (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <Text style={[styles.cell, { color: colors.text }]} numberOfLines={1}>{item.rota_destino}</Text>
      <Text style={[styles.cell, { color: colors.text }]}>{item.tipo_veiculo}</Text>
      <Text style={[styles.cell, { color: colors.text }]}>{item.total_pedagios?.toFixed(2)}</Text>
      <View style={[styles.cell, styles.actions]}>
        <TouchableOpacity onPress={() => openEdit(item)} style={{ marginRight: 8 }}>
          <Edit2 size={18} color={colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleDelete(item.id)}>
          <Trash2 size={18} color={colors.error} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={tolls}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={renderHeader}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={{ textAlign: 'center', color: colors.textSecondary, marginTop: 20 }}>Nenhum pedágio cadastrado.</Text>}
      />
      
      <TouchableOpacity 
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => { resetForm(); setModalVisible(true); }}
      >
        <Plus color="#FFF" size={24} />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {editingItem ? 'Editar Pedágio' : 'Novo Pedágio'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X color={colors.textSecondary} size={24} />
              </TouchableOpacity>
            </View>

            <ScrollView>
              <Input label="Rota Destino" value={formData.rota_destino} onChangeText={t => handleChange('rota_destino', t)} />
              <Input label="Tipo Veículo" value={formData.tipo_veiculo} onChangeText={t => handleChange('tipo_veiculo', t)} />
              
              <View style={styles.formRow}>
                <Input style={styles.halfInput} label="Qtd Pedágio 1" value={formData.qtd_pedagio} onChangeText={t => handleChange('qtd_pedagio', t)} keyboardType="numeric" />
                <Input style={styles.halfInput} label="Valor Unit. 1" value={formData.valor_me_pedagios} onChangeText={t => handleChange('valor_me_pedagios', t)} keyboardType="numeric" />
              </View>

              <View style={styles.formRow}>
                <Input style={styles.halfInput} label="Qtd Pedágio 2" value={formData.qtd_pedagio2} onChangeText={t => handleChange('qtd_pedagio2', t)} keyboardType="numeric" />
                <Input style={styles.halfInput} label="Valor Unit. 2" value={formData.valor_me_pedagios2} onChangeText={t => handleChange('valor_me_pedagios2', t)} keyboardType="numeric" />
              </View>

              <Input label="Total Pedágios" value={formData.total_pedagios} onChangeText={t => handleChange('total_pedagios', t)} keyboardType="numeric" />

              <Button title="Salvar" onPress={handleSave} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { paddingBottom: 80 },
  row: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  headerRow: {
    paddingVertical: 16,
  },
  cell: {
    flex: 1,
    fontSize: 14,
  },
  headerCell: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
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
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  formRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  }
});
