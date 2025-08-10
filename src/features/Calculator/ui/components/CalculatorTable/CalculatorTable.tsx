import { MinusOutlined, PlusOutlined } from '@ant-design/icons'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { Button, Flex, Table, Typography, InputNumber } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { observer } from 'mobx-react-lite'
import { DndProvider } from 'react-dnd'
import dayjs from 'dayjs'
import styles from './CalculatorTable.module.scss'
import {
  calculatorTableStore,
  type PaymentRow,
  DraggableBodyRow,
} from 'features/Calculator'
import { formatCurrencyKZT } from 'shared/utils'

export const CalculatorTable: React.FC = observer(() => {
  const { removeRow, rows, addRow, editingId, startEditAmount, changeDraftAmount, saveAmount, cancelAmount, draftAmount } = calculatorTableStore
  const { Text } = Typography

  const columns: ColumnsType<PaymentRow> = [
    {
      title: '№',
      dataIndex: 'index',
      width: 60,
      align: 'center',
      render: (_v, _r, i) => i + 1,
    },
    {
      title: 'Тип оплаты',
      dataIndex: 'type',
      width: 150,
      align: 'left',
      render: (value) => <Text>{value}</Text>,
    },
    {
      title: 'День',
      dataIndex: 'dayOfMonth',
      width: 80,
      align: 'center',
      render: (value) => <Text>{value}</Text>,
    },
    {
      title: 'Дата',
      dataIndex: 'dateISO',
      align: 'left',
      width: 150,
      render: (iso) => <Text>{dayjs(iso).format('DD.MM.YYYY')}</Text>,
    },
    {
      title: 'Сумма, ₸',
      dataIndex: 'amount',
      align: 'left',
      width: 180,
      render: (value, record) => (
        <div className={styles.amountCell}>
          {editingId === record.id ? (
            <div className={styles.editWrap}>
              <InputNumber
                value={draftAmount}
                min={0}
                className={styles.amountEditor}
                onChange={(v) => changeDraftAmount(typeof v === 'number' ? v : null)}
                onPressEnter={saveAmount}
                onBlur={saveAmount}
              />
              <Button type='link' size='small' onClick={cancelAmount}>Отмена</Button>
            </div>
          ) : (
            <Text strong onClick={() => startEditAmount(record.id, value)} className={styles.amountValue}>
              {formatCurrencyKZT(value)}
            </Text>
          )}
        </div>
      ),
    },
    {
      title: '',
      dataIndex: 'actions',
      width: 60,
      align: 'center',
      render: (_v, record) => (
        <Button
          type='text'
          icon={<MinusOutlined />}
          onClick={() => removeRow(record.id)}
          className={styles.iconBtn}
        />
      ),
    },
  ]

  return (
    <DndProvider backend={HTML5Backend}>
      <Table
        rowKey='id'
        columns={columns}
        dataSource={rows}
        pagination={false}
        size='middle'
        components={{ body: { row: DraggableBodyRow } }}
        onRow={(record, index) => ({ 'data-row-key': record.id, 'data-row-index': index ?? 0 } as React.HTMLAttributes<HTMLTableRowElement>)}
        footer={() => (
          <Flex justify='end'>
            <Button
              color='primary'
              variant='text'
              icon={<PlusOutlined />}
              className={styles.add}
              onClick={() => addRow()}
            />
          </Flex>
        )}
      />
    </DndProvider>
  )
})
