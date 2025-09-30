'use client';

import React, { useState } from 'react';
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
} from 'antd';
import dayjs, { Dayjs } from 'dayjs';
import axios from 'axios';

const { Title, Text } = Typography;

type LicenceStatusRequest = {
  licenceNumber: string;
  issuingState: string; // e.g. NSW
  givenName: string;    // e.g. JANE
  familyName: string;   // e.g. DOE
  dateOfBirth: string;  // YYYY-MM-DD
};

type LicenceStatusSuccess = {
  status: string;       // e.g. VALID
  class?: string;       // 驾照类别
  expiryDate?: string;
  issueDate?: string;
  issuingState: string;
  holder?: {
    initials?: string;
    yearOfBirth?: number;
  };
};

type LicenceStatusError = {
  error: {
    code: 'NO_MATCH' | 'INVALID_INPUT' | 'FORBIDDEN' | 'RATE_LIMITED' | string;
    message: string;
    details?: Record<string, any>;
  };
  correlationId?: string;
};

type FormValues = {
  licenceNumber: string;
  issuingState: string;
  givenName: string;
  familyName: string;
  dateOfBirth: Dayjs;
};

const STATES = ['NSW', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'ACT', 'NT'];

export default function DriverCheckPage() {
  const [form] = Form.useForm<FormValues>();
  const [loading, setLoading] = useState(false);
  const [ok, setOk] = useState<LicenceStatusSuccess | null>(null);
  const [err, setErr] = useState<LicenceStatusError | null>(null);

  const onSubmit = async (values: FormValues) => {
    setLoading(true);
    setOk(null);
    setErr(null);

    const payload: LicenceStatusRequest = {
      licenceNumber: values.licenceNumber.trim(),
      issuingState: values.issuingState.toUpperCase(),
      givenName: values.givenName.trim().toUpperCase(),
      familyName: values.familyName.trim().toUpperCase(),
      dateOfBirth: dayjs(values.dateOfBirth).format('YYYY-MM-DD'),
    };

    try {
      const res = await axios.post<LicenceStatusSuccess>(
        'http://localhost:8080/licences/status',
        payload,
        { headers: { 'Content-Type': 'application/json' } }
      );
      setOk(res.data);
    } catch (e: any) {
      // 后端4xx/5xx通常在 error.response 里
      const data = e?.response?.data as LicenceStatusError | undefined;
      if (data?.error) {
        setErr(data);
      } else {
        // 网络错误/无法解析时，给一个兜底错误
        setErr({
          error: {
            code: 'UPSTREAM_UNAVAILABLE',
            message:
              e?.message || 'State registry service unavailable.',
          },
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: 32 }}>
      <Title level={3} style={{ marginBottom: 16 }}>
        Driver Licence Status Check
      </Title>

      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={onSubmit}
          initialValues={{ issuingState: 'NSW' }}
        >
          <Form.Item
            label="Licence Number"
            name="licenceNumber"
            rules={[
              { required: true, message: 'Please enter the licence number' },
              { pattern: /^[A-Za-z0-9-]+$/, message: 'Only letters / numbers / -' },
            ]}
          >
            <Input placeholder="e.g. 12345678" allowClear />
          </Form.Item>

          <Form.Item
            label="Issuing State"
            name="issuingState"
            rules={[{ required: true, message: 'Please select the issuing state' }]}
          >
            <Select
              options={STATES.map(s => ({ value: s, label: s }))}
              showSearch
            />
          </Form.Item>

          <Form.Item
            label="Given Name"
            name="givenName"
            rules={[{ required: true, message: 'Please enter given name' }]}
          >
            <Input placeholder="e.g. JANE" allowClear />
          </Form.Item>

          <Form.Item
            label="Family Name"
            name="familyName"
            rules={[{ required: true, message: 'Please enter family name' }]}
          >
            <Input placeholder="e.g. DOE" allowClear />
          </Form.Item>

          <Form.Item
            label="Date of Birth"
            name="dateOfBirth"
            rules={[{ required: true, message: 'Please select date of birth' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>
              Check Status
            </Button>
          </Form.Item>
        </Form>
      </Card>

      <Space direction="vertical" style={{ width: '100%', marginTop: 16 }}>
        {ok && (
          <Card title="Result">
            <Descriptions column={1} size="middle">
              <Descriptions.Item label="Status">
                <Text strong>{ok.status}</Text>
              </Descriptions.Item>
              {ok.class && (
                <Descriptions.Item label="Class">{ok.class}</Descriptions.Item>
              )}
              {ok.issueDate && (
                <Descriptions.Item label="Issue Date">{ok.issueDate}</Descriptions.Item>
              )}
              {ok.expiryDate && (
                <Descriptions.Item label="Expiry Date">{ok.expiryDate}</Descriptions.Item>
              )}
              <Descriptions.Item label="Issuing State">{ok.issuingState}</Descriptions.Item>
              {ok.holder && (
                <>
                  {ok.holder.initials && (
                    <Descriptions.Item label="Holder Initials">
                      {ok.holder.initials}
                    </Descriptions.Item>
                  )}
                  {ok.holder.yearOfBirth && (
                    <Descriptions.Item label="Year of Birth">
                      {ok.holder.yearOfBirth}
                    </Descriptions.Item>
                  )}
                </>
              )}
            </Descriptions>
          </Card>
        )}

        {err && (
          <Alert
            type="error"
            showIcon
            message={`${err.error.code}: ${err.error.message}`}
            description={
              <div>
                {err.correlationId && (
                  <div>
                    <Text type="secondary">
                      correlationId: {err.correlationId}
                    </Text>
                  </div>
                )}
                {err.error.details && (
                  <pre style={{ margin: 0 }}>
{JSON.stringify(err.error.details, null, 2)}
                  </pre>
                )}
              </div>
            }
          />
        )}
      </Space>
    </div>
  );
}