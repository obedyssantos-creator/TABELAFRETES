import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, Modal, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { getFreights, addFreight, updateFreight, deleteFreight } from '../../services/db';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Plus, Edit2, Trash2, X } from 'lucide-react-native';
import { useFocusEffect } from 'expo-router';

export default function FreightsScreen() {
  const { colors } = useTheme();
  const [freights, setFreights] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  // Form States
  const [formData, setFormData] = useState({
    rota_destino: '',
    qtd_municipios: '',
    qtd_max_lojas: '',
    km_rota: '',
    custo_km: '',
    tipo_veiculo: '',
    ocupacao: '',
    capacidade: '',
    reajuste: '',
    valor_base: '',
    qtd_pedagio: '',
    valor_me_pedagios: '',
    total_pedagios: '',
    valor_total_frete: '',
    valor_pedido_minimo: '',
    percentual_despesa: ''
  });

  const loadData = async () => {
    const data = await getFreights();
    // @ts-ignore
    setFreights(data);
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
    if (!formData.rota_destino || !formData.tipo_veiculo) {
      Alert.alert('Erro', 'Rota e Tipo de Veículo são obrigatórios');
      return;
    }

    const payload = {
      rota_destino: formData.rota_destino,
      qtd_municipios: parseInt(formData.qtd_municipios) || 0,
      qtd_max_lojas: parseInt(formData.qtd_max_lojas) || 0,
      km_rota: parseFloat(formData.km_rota) || 0,
      custo_km: parseFloat(formData.custo_km) || 0,
      tipo_veiculo: formData.tipo_veiculo,
      ocupacao: formData.ocupacao,
      capacidade: formData.capacidade,
      reajuste: parseFloat(formData.reajuste) || 0,
      valor_base: parseFloat(formData.valor_base) || 0,
      qtd_pedagio: parseInt(formData.qtd_pedagio) || 0,
      valor_me_pedagios: parseFloat(formData.valor_me_pedagios) || 0,
      total_pedagios: parseFloat(formData.total_pedagios) || 0,
      valor_total_frete: parseFloat(formData.valor_total_frete) || 0,
      valor_pedido_minimo: parseFloat(formData.valor_pedido_minimo) || 0,
      percentual_despesa: parseFloat(formData.percentual_despesa) || 0,
    };

    if (editingItem) {
      await updateFreight(editingItem.id, payload);
    } else {
      await addFreight(payload);
    }
    
    setModalVisible(false);
    resetForm();
    loadData();
  };

  const handleDelete = (id: number) => {
    Alert.alert('Confirmar', 'Deseja excluir este frete?', [
      { text: 'Não', style: 'cancel' },
      { text: 'Sim', onPress: async () => {
          await deleteFreight(id);
          loadData();
        } 
      }
    ]);
  };

  const openEdit = (item: any) => {
    setEditingItem(item);
    setFormData({
      rota_destino: item.rota_destino,
      qtd_municipios: item.qtd_municipios?.toString() || '',
      qtd_max_lojas: item.qtd_max_lojas?.toString() || '',
      km_rota: item.km_rota?.toString() || '',
      custo_km: item.custo_km?.toString() || '',
      tipo_veiculo: item.tipo_veiculo,
      ocupacao: item.ocupacao || '',
      capacidade: item.capacidade || '',
      reajuste: item.reajuste?.toString() || '',
      valor_base: item.valor_base?.toString() || '',
      qtd_pedagio: item.qtd_pedagio?.toString() || '',
      valor_me_pedagios: item.valor_me_pedagios?.toString() || '',
      total_pedagios: item.total_pedagios?.toString() || '',
      valor_total_frete: item.valor_total_frete?.toString() || '',
      valor_pedido_minimo: item.valor_pedido_minimo?.toString() || '',
      percentual_despesa: item.percentual_despesa?.toString() || ''
    });
    setModalVisible(true);
  };

  const resetForm = () => {
    setEditingItem(null);
    setFormData({
      rota_destino: '', qtd_municipios: '', qtd_max_lojas: '', km_rota: '', custo_km: '',
      tipo_veiculo: '', ocupacao: '', capacidade: '', reajuste: '', valor_base: '',
      qtd_pedagio: '', valor_me_pedagios: '', total_pedagios: '', valor_total_frete: '',
      valor_pedido_minimo: '', percentual_despesa: ''
    });
  };

  const renderHeader = () => (
    <View style={[styles.row, styles.headerRow, { backgroundColor: colors.primary }]}>
      <Text style={[styles.cell, styles.headerCell]}>Rota</Text>
      <Text style={[styles.cell, styles.headerCell]}>Veículo</Text>
      <Text style={[styles.cell, styles.headerCell]}>R$/KM</Text>
      <Text style={[styles.cell, styles.headerCell]}>Total Frete</Text>
      <Text style={[styles.cell, styles.headerCell]}>% Desp.</Text>
      <Text style={[styles.cell, styles.headerCell]}>Ações</Text>
    </View>
  );

  const renderItem = ({ item }: any) => (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <Text style={[styles.cell, { color: colors.text }]} numberOfLines={1}>{item.rota_destino}</Text>
      <Text style={[styles.cell, { color: colors.text }]}>{item.tipo_veiculo}</Text>
      <Text style={[styles.cell, { color: colors.text }]}>{item.custo_km?.toFixed(2)}</Text>
      <Text style={[styles.cell, { color: colors.text }]}>{item.valor_total_frete?.toFixed(2)}</Text>
      <Text style={[styles.cell, { color: colors.text }]}>{item.percentual_despesa?.toFixed(2)}%</Text>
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
      <ScrollView horizontal contentContainerStyle={{ minWidth: '100%' }}>
        <View style={{ minWidth: 600 }}> 
          <FlatList
            data={freights}
            keyExtractor={(item) => item.id.toString()}
            ListHeaderComponent={renderHeader}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
            ListEmptyComponent={<Text style={{ textAlign: 'center', color: colors.textSecondary, marginTop: 20 }}>Nenhum frete cadastrado.</Text>}
          />
        </View>
      </ScrollView>
      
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
                {editingItem ? 'Editar Frete' : 'Novo Frete'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X color={colors.textSecondary} size={24} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: '80%' }}>
              <Input label="Rota Destino" value={formData.rota_destino} onChangeText={t => handleChange('rota_destino', t)} />
              <Input label="Tipo Veículo" value={formData.tipo_veiculo} onChangeText={t => handleChange('tipo_veiculo', t)} />
              <View style={styles.formRow}>
                <Input style={styles.halfInput} label="Custo KM" value={formData.custo_km} onChangeText={t => handleChange('custo_km', t)} keyboardType="numeric" />
                <Input style={styles.halfInput} label="KM Rota" value={formData.km_rota} onChangeText={t => handleChange('km_rota', t)} keyboardType="numeric" />
              </View>
              <View style={styles.formRow}>
                <Input style={styles.halfInput} label="Capacidade" value={formData.capacidade} onChangeText={t => handleChange('capacidade', t)} />
                <Input style={styles.halfInput} label="Ocupação" value={formData.ocupacao} onChangeText={t => handleChange('ocupacao', t)} />
              </View>
              <View style={styles.formRow}>
                <Input style={styles.halfInput} label="Valor Base" value={formData.valor_base} onChangeText={t => handleChange('valor_base', t)} keyboardType="numeric" />
                <Input style={styles.halfInput} label="Total Frete" value={formData.valor_total_frete} onChangeText={t => handleChange('valor_total_frete', t)} keyboardType="numeric" />
              </View>
              <View style={styles.formRow}>
                <Input style={styles.halfInput} label="Qtd Pedágio" value={formData.qtd_pedagio} onChangeText={t => handleChange('qtd_pedagio', t)} keyboardType="numeric" />
                <Input style={styles.halfInput} label="Total Pedágios" value={formData.total_pedagios} onChangeText={t => handleChange('total_pedagios', t)} keyboardType="numeric" />
              </View>
              <Input label="Pedido Mínimo" value={formData.valor_pedido_minimo} onChangeText={t => handleChange('valor_pedido_minimo', t)} keyboardType="numeric" />
              <Input label="% Despesa" value={formData.percentual_despesa} onChangeText={t => handleChange('percentual_despesa', t)} keyboardType="numeric" />
              
              <Button title="Salvar" onPress={handleSave} style={{ marginTop: 10 }} />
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
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  headerRow: {
    paddingVertical: 16,
  },
  cell: {
    flex: 1,
    fontSize: 14,
    paddingHorizontal: 4,
  },
  headerCell: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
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
    maxHeight: '90%',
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
