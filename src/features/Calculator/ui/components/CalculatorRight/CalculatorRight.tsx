import { calculatorStore } from 'features/Calculator'
import styles from './CalculatorRight.module.scss'
import { UnderlinedNumberInput } from 'shared/ui'
import { formatCurrencyKZT } from 'shared/utils'
import { Card, Flex, Typography } from 'antd'
import { observer } from 'mobx-react-lite'

const fmt = (n: number) => formatCurrencyKZT(n)

export const CalculatorRight: React.FC = observer(() => {
  const { Paragraph, Title } = Typography
  const {
    initialsSum,
    initialsPercentSum,
    totalsByYear,
    totalCost,
    totalCostDraft,
    pricePerSquareMeterDraft,
    setTotalCostDraft,
    setPricePerSquareMeterDraft,
  } = calculatorStore

  const pluralizeYears = (n: number) => {
    const mod10 = n % 10
    const mod100 = n % 100
    if (mod10 === 1 && mod100 !== 11) return 'год'
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'года'
    return 'лет'
  }
  return (
    <Flex vertical gap={15}>
      <Card className={styles.card}>
        <Flex vertical className={styles.text}>
          <Paragraph className={styles.title}>Стоимость, ₸:</Paragraph>
          <UnderlinedNumberInput
            value={totalCostDraft}
            onChange={setTotalCostDraft}
            underlineColor='var(--card-bg)'
            textColor='var(--card-bg)'
          />
        </Flex>
      </Card>

      <Card className={styles.card}>
        <Flex vertical className={styles.text}>
          <Paragraph className={styles.title}>Цена за м², ₸:</Paragraph>
          <UnderlinedNumberInput
            value={pricePerSquareMeterDraft}
            onChange={setPricePerSquareMeterDraft}
            underlineColor='var(--card-bg)'
            textColor='var(--card-bg)'
          />
        </Flex>
      </Card>

      <Card className={styles.cardWhite}>
        <Flex vertical className={styles.text}>
          <Paragraph className={styles.paragraph}>ПВ + Задаток</Paragraph>
          <Flex justify='space-between' align='center'>
            <Title level={5} className={styles.title}>
              {fmt(initialsSum)}
            </Title>
            <span className={styles.sep} />
            <Title level={5} className={styles.percent}>
              {initialsPercentSum}%
            </Title>
          </Flex>
        </Flex>
      </Card>

      {totalsByYear.map(([yearIndex, sum]) => {
        const total = totalCost ?? 0
        const pct = total ? Math.round((sum / total) * 100) : 0
        return (
          <Card key={yearIndex} className={styles.cardWhite}>
            <Flex vertical className={styles.text}>
              <Paragraph className={styles.paragraph}>
                за {yearIndex} {pluralizeYears(yearIndex)}
              </Paragraph>
              <Flex justify='space-between' align='center'>
                <Title level={5} className={styles.title}>
                  {fmt(sum)}
                </Title>
                <span className={styles.sep} />
                <Title level={5} className={styles.percent}>
                  {total ? `${pct}%` : '—'}
                </Title>
              </Flex>
            </Flex>
          </Card>
        )
      })}
    </Flex>
  )
})
