import styles from './CalculatorLeft.module.scss'
import { UnderlinedNumberInput } from 'shared/ui'
import { observer } from 'mobx-react-lite'
import dayjs from 'dayjs'
import {
  Button,
  Card,
  Flex,
  Select,
  Slider,
  Typography,
  DatePicker,
} from 'antd'
import {
  calculatorLeftStore,
  calculatorStore,
  PaymentForm,
  PAYMENT_FORM_LABEL,
} from 'features/Calculator'

export const CalculatorLeft: React.FC = observer(() => {
  const { totalCost, totalCostDraft, applyFromDraft } = calculatorStore
  const { Title, Paragraph } = Typography
  const {
    draft,
    setDraftForm,
    setDraftDepositAmount,
    setDraftInitialPaymentDateISO,
    setDraftInitialPaymentAmount,
    setDraftPaymentsCount,
  } = calculatorLeftStore

  const baseCost = totalCostDraft ?? totalCost ?? 0

  const depositPercentDraft =
    baseCost > 0 ? Math.round(((draft.depositAmount ?? 0) / baseCost) * 100) : 0

  const initialPercentDraft =
    baseCost > 0
      ? Math.round(((draft.initialPaymentAmount ?? 0) / baseCost) * 100)
      : 0

  const handleDepositPctChange = (pct: number) => {
    if (baseCost <= 0) return
    setDraftDepositAmount(Math.round((baseCost * pct) / 100))
  }

  const handleInitialPctChange = (pct: number) => {
    if (baseCost <= 0) return
    setDraftInitialPaymentAmount(Math.round((baseCost * pct) / 100))
  }

  return (
    <Flex vertical gap={15} className={styles.left}>
      <Card className={styles.card}>
        <Paragraph className={styles.labelMuted}>Форма оплаты</Paragraph>
        <Select
          className={styles.select}
          variant='borderless'
          value={draft.form}
          onChange={(val) => setDraftForm(val as PaymentForm)}
          options={[
            {
              label: PAYMENT_FORM_LABEL[PaymentForm.INSTALLMENT_20],
              value: PaymentForm.INSTALLMENT_20,
            },
            {
              label: PAYMENT_FORM_LABEL[PaymentForm.INSTALLMENT_30],
              value: PaymentForm.INSTALLMENT_30,
            },
          ]}
        />
      </Card>

      <Card className={styles.card}>
        <Paragraph className={styles.labelMuted}>Задаток</Paragraph>
        <Flex justify='space-between' align='center'>
          <UnderlinedNumberInput
            value={draft.depositAmount}
            onChange={(v) => setDraftDepositAmount(v)}
            underlineColor='var(--primary)'
            textColor='var(--primary)'
          />
          <Title level={5} className={styles.valueStrong}>
            {depositPercentDraft}%
          </Title>
        </Flex>
        <Slider
          min={0}
          max={100}
          step={1}
          value={depositPercentDraft}
          onChange={(v) => handleDepositPctChange(v as number)}
          disabled={baseCost <= 0}
          className={styles.slider}
        />
      </Card>

      <Card className={styles.card}>
        <Paragraph className={styles.labelMuted}>Дата ПВ</Paragraph>
        <DatePicker
          className={styles.date}
          format='DD.MM.YYYY'
          value={
            draft.initialPaymentDateISO
              ? dayjs(draft.initialPaymentDateISO)
              : undefined
          }
          onChange={(d) =>
            setDraftInitialPaymentDateISO(d ? d.format('YYYY-MM-DD') : '')
          }
        />
      </Card>

      <Card className={styles.card}>
        <Paragraph className={styles.labelMuted}>ПВ</Paragraph>
        <Flex justify='space-between' align='center'>
          <UnderlinedNumberInput
            value={draft.initialPaymentAmount}
            onChange={(v) => setDraftInitialPaymentAmount(v)}
            underlineColor='var(--primary)'
            textColor='var(--primary)'
          />
          <Title level={5} className={styles.valueStrong}>
            {initialPercentDraft}%
          </Title>
        </Flex>
        <Slider
          min={0}
          max={100}
          step={1}
          value={initialPercentDraft}
          onChange={(v) => handleInitialPctChange(v as number)}
          disabled={baseCost <= 0}
          className={styles.slider}
        />
      </Card>

      <Card className={styles.card}>
        <Paragraph className={styles.labelMuted}>Количество платежей</Paragraph>
        <Flex gap={8} align='center' justify='space-between'>
          <Title level={5} className={styles.valueStrong}>
            {draft.paymentsCount}
          </Title>
          <Slider
            min={0}
            max={48}
            value={draft.paymentsCount}
            onChange={(v) => setDraftPaymentsCount(v as number)}
            className={styles.slider}
          />
          <Title level={5} className={styles.valueStrong}>
            48
          </Title>
        </Flex>
      </Card>
      <Button
        className={styles.saveBtn}
        onClick={applyFromDraft}
        disabled={calculatorStore.validationIssues.length > 0}
      >
        Сохранить
      </Button>
    </Flex>
  )
})
