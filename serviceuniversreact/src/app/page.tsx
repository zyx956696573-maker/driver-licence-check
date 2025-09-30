'use client';

import React from 'react';
import {
  Form,
  Input,
  DatePicker,
  Button,
  Select,
  Card,
  Alert,
  Descriptions,
  Space,
  Typography,
  Spin,
} from 'antd';
import axios from 'axios';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const STATES = [
  { label: 'NSW', value: 'NSW' },
  { label: 'VIC', value: 'VIC' },
  { label: 'QLD', value: 'QLD' },
  { label: 'SA',  value: 'SA'  },
  { label: 'WA',  value: 'WA'  },
  { label: 'TAS', value: 'TAS' },
  { label: 'ACT', value: 'ACT' },
  { label: 'NT',  value: 'NT'  },
];

type FormValues = {
  licenceNumber: string;
  issuingState: string;
  givenName: string;
  familyName: string;
  dateOfBirth: dayjs.Dayjs;
};

type SuccessResponse = {
  status: string;
  class: string;
  expiryDate: string;
  issueDate: string;
  issuingState: string;
  holder: { initials: string; yearOfBirth: number };
};

type ErrorResponse = {
  error: { code: string; message: string; details?: any };
  correlationId?: string;
};

export default function DriverCheckPage() {
  const [form] = Form.useForm<FormValues>();
  const [submitting, setSubmitting] = React.useState(false);
  const [ok, setOk] = React.useState<SuccessResponse | null>(null);
  const [err, setErr] = React.useState<ErrorResponse | null>(null);

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    setOk(null);
    setErr(null);
    try {
      const payload = {
        licenceNumber: values.licenceNumber.trim(),
        issuingState: values.issuingState,
        givenName: values.givenName.trim(),
        familyName: values.familyName.trim(),
        dateOfBirth: values.dateOfBirth.format('YYYY-MM-DD'),
      };

      const { data } = await axios.post<SuccessResponse>(
        'http://localhost:8080/licences/status',
        payload,
        { headers: { 'Content-Type': 'application/json' } }
      );

      setOk(data);
    } catch (e: any) {
      if (e.response?.data) {
        setErr(e.response.data as ErrorResponse);
      } else {
        setErr({ error: { code: 'NETWORK', message: e.message } });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ maxWidth: 720, margin: '40px auto', padding: 24 }}>
      <Title level={3} style={{ marginBottom: 16 }}>
        驾驶证状态查询（Driver Licence Status Check）
      </Title>

      <Card>
        <Form
          form={form}
          layout="vertical"
          initialValues={{ issuingState: 'NSW' }}
          onFinish={onSubmit}
        >
          <Form.Item
            label="驾驶证号码（Licence Number）"
            name="licenceNumber"
            rules={[{ required: true, message: '请输入驾驶证号码' }]}
          >
            <Input placeholder="例如：A12345678" allowClear />
          </Form.Item>

          <Form.Item
            label="签发州（Issuing State）"
            name="issuingState"
            rules={[{ required: true, message: '请选择签发州' }]}
          >
            <Select options={STATES} />
          </Form.Item>

          <Form.Item
            label="名字（Given Name）"
            name="givenName"
            rules={[{ required: true, message: '请输入名字' }]}
          >
            <Input placeholder="例如：JANE" allowClear />
          </Form.Item>

          <Form.Item
            label="姓氏（Family Name）"
            name="familyName"
            rules={[{ required: true, message: '请输入姓氏' }]}
          >
            <Input placeholder="例如：DOE" allowClear />
          </Form.Item>

          <Form.Item
            label="出生日期（Date of Birth）"
            name="dateOfBirth"
            rules={[{ required: true, message: '请选择出生日期' }]}
          >
            <DatePicker style={{ width: '100%' }} placeholder="YYYY-MM-DD" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={submitting}>
                查询
              </Button>
              <Button
                onClick={() => {
                  form.resetFields();
                  setOk(null);
                  setErr(null);
                }}
                disabled={submitting}
              >
                重置
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <div style={{ marginTop: 16 }}>
        {submitting && <Spin tip="查询中..." />}

        {ok && (
          <Card style={{ marginTop: 12 }} title="查询结果">
            <Alert
              type="success"
              showIcon
              message={`状态：${ok.status}`}
              style={{ marginBottom: 12 }}
            />
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="类别（Class）">{ok.class}</Descriptions.Item>
              <Descriptions.Item label="签发州">{ok.issuingState}</Descriptions.Item>
              <Descriptions.Item label="签发日期">{ok.issueDate}</Descriptions.Item>
              <Descriptions.Item label="到期日期">{ok.expiryDate}</Descriptions.Item>
              <Descriptions.Item label="持有人首字母">{ok.holder.initials}</Descriptions.Item>
              <Descriptions.Item label="出生年份">{ok.holder.yearOfBirth}</Descriptions.Item>
            </Descriptions>
          </Card>
        )}

        {err && (
          <Alert
            style={{ marginTop: 12 }}
            type="error"
            showIcon
            message={`${err.error.code}: ${err.error.message}`}
            description={
              err.correlationId ? (
                <Text type="secondary">correlationId: {err.correlationId}</Text>
              ) : null
            }
          />
        )}
      </div>
    </div>
  );
}