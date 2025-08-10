import { useDrag, useDrop } from 'react-dnd'
import { useRef } from 'react'
import { calculatorTableStore, calculatorStore, ROW_DND_TYPE, type DragRowItem, type TableBodyRowProps } from 'features/Calculator'

export const DraggableBodyRow: React.FC<TableBodyRowProps> = (props) => {
  const { moveRow } = calculatorTableStore
  const {
    className,
    style,
    children,
    'data-row-key': rowKey,
    'data-row-index': index,
    ...rest
  } = props

  const ref = useRef<HTMLTableRowElement | null>(null)

  const [, drop] = useDrop<DragRowItem>({
    accept: ROW_DND_TYPE,
    hover: (item) => {
      if (item.index === index) return
      moveRow(item.index, index)
      item.index = index
    },
    drop: () => {
      calculatorStore.reflowAfterDrag()
    }
  })

  const [, drag] = useDrag<DragRowItem>({ type: ROW_DND_TYPE, item: { type: ROW_DND_TYPE, id: rowKey, index } })

  drag(drop(ref))

  return (
    <tr ref={ref} className={className} style={style} {...rest}>
      {children}
    </tr>
  )
}