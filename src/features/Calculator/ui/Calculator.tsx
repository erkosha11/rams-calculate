import {
  CalculatorLeft,
  CalculatorRight,
  CalculatorTable,
} from 'features/Calculator'
import styles from './Calculator.module.scss'
import { Flex, Typography } from 'antd'

export const Calculator = () => {
  const { Title } = Typography
  return (
    <Flex justify='center' align='center' className={styles.wrapper}>
      <Flex vertical className={styles.calculator}>
        <Title level={2}>Калькулятор</Title>
        <Flex gap={45}>
          <CalculatorLeft />
          <CalculatorTable />
          <CalculatorRight />
        </Flex>
      </Flex>
    </Flex>
  )
}
