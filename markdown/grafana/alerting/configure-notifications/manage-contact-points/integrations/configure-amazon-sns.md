<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/manage-contact-points/integrations/configure-amazon-sns/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Amazon SNS 알림 설정하기

수신 지점에서 Amazon SNS 통합을 사용하여 SNS 토픽으로 경보 알림을 보냅니다. 그런 다음 SNS 계정에서 사용하는 서로 다른 구독자 채널로 알림을 전달하도록 SNS 토픽을 설정합니다.

## 시작하기 전에

시작하기 전에 다음이 있는지 확인하세요.

- **AWS SNS 토픽**: 알림을 보낼 SNS 토픽입니다.
- **필요한 접근 권한이 있는 AWS IAM 자격 증명**: SNS 토픽에 메시지를 게시하는 데 필요한 권한이 있는 IAM 자격 증명(예: 사용자, 역할)입니다.

최소 설정은 [액세스 키를 사용하는 예제](#example-using-an-access-key)를 참고하세요.

## 수신 지점용 Amazon SNS 설정하기

SNS 통합으로 수신 지점을 만들려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alerting** -> **Notification configuration**으로 이동한 다음 **Contact points** 탭을 선택합니다.
1. **+ Add contact point**를 클릭합니다.
1. 수신 지점의 이름을 입력합니다.
1. **Integration** 목록에서 **AWS SNS**를 선택합니다.
1. SNS 구성에 필요한 [설정](#sns-settings)을 지정합니다.
1. **Save contact point**를 클릭합니다.

수신 지점을 테스트하고 알림을 활성화하는 방법을 포함하여 수신 지점에 대한 자세한 내용은 [수신 지점 설정하기](../index.md)를 참고하세요.

## SNS 설정

- **The Amazon SNS API URL**: (선택 사항) SNS API URL입니다. 예: `https://sns.us-east-2.amazonaws.com`. 지정하지 않으면 SNS SDK의 SNS API URL이 사용됩니다.
- **Signature Version (sigv4)**: 요청에 서명하기 위한 AWS의 Signature Verification 4 서명 과정을 설정합니다.
    - **Region**: (선택 사항) AWS 리전입니다. 비어 있으면 기본 자격 증명 체인의 리전이 사용됩니다.
    - **Access Key** : (선택 사항) AWS API 액세스 키입니다.
    - **Secret Key**: (선택 사항) AWS API 시크릿 키입니다.
        > `Access Key`와 `Secret Key`는 함께 제공하거나 함께 비워 두어야 합니다.
        >
        > 비워 두면 Grafana는 환경 변수(`AWS_ACCESS_KEY_ID`와 `AWS_SECRET_ACCESS_KEY`), 공유 자격 증명 파일, EC2 인스턴스 역할을 포함한 기본 자격 증명 체인을 사용하여 자격 증명을 검색합니다.
    - **Profile**: (선택 사항) 인증에 사용되는 이름이 지정된 AWS 프로필입니다.
- **SNS topic ARN**: (선택 사항) 이 값을 지정하지 않으면 `Phone number` 또는 `Target ARN`의 값을 지정해야 합니다. FIFO SNS 토픽을 사용하는 경우 그룹 키가 같은 메시지가 SNS 기본 중복 제거 창에 의해 중복 제거되지 않도록 메시지 그룹 간격을 5분보다 길게 설정해야 합니다.
- **Phone number**: (선택 사항) 메시지가 SMS로 전달되는 경우 E.164 형식의 전화번호입니다. 이 값을 지정하지 않으면 `SNS topic ARN` 또는 `Target ARN`의 값을 지정해야 합니다.
- **Target ARN**: (선택 사항) 메시지가 모바일 알림으로 전달되는 경우 모바일 플랫폼 엔드포인트 ARN입니다. 이 값을 지정하지 않으면 `SNS topic ARN` 또는 `Phone number`의 값을 지정해야 합니다.
- **Subject**: (선택 사항) 제목을 사용자 지정합니다. 이 필드는 [알림 템플릿](../../template-notifications/index.md)을 지원하며 기본적으로 기본 제목 템플릿(`default.title`)을 사용합니다. **빈 문자열일 수 없습니다**.
- **Message**: (선택 사항) 메시지를 사용자 지정합니다. 이 필드는 [알림 템플릿](../../template-notifications/index.md)을 지원하며 기본적으로 기본 메시지 템플릿(`default.message`)을 사용합니다.
- **Attributes**: (선택 사항) SNS 메시지 어트리뷰트를 추가합니다.

## 액세스 키를 사용하는 예제

이 절에서는 경보에서 Amazon SNS를 설정하기 위한 최소 설정을 설명합니다.

### 1. SNS 토픽과 이메일 구독자 만들기

1. **AWS 콘솔에서 SNS로 이동합니다**.
    - [Amazon SNS 콘솔](https://console.aws.amazon.com/sns/v3/home)로 이동합니다.

2. **새 토픽을 만듭니다**.
    - **Topics** 페이지에서 **"Create topic"**을 선택합니다.
    - 유형으로 **"Standard"**를 선택합니다.
    - 토픽의 **Name**을 입력합니다. 예: `My-Topic`.
    - **Encryption**: 이 최소 설정에서는 비활성화된 상태로 둡니다.
    - **"Create topic"**을 클릭합니다.

3. (선택 사항) **테스트에 도움이 되도록 이메일 구독자를 추가합니다**.
    - 새로 만든 토픽 안에서 **"Create subscription"**을 클릭합니다.
    - **Protocol**: `Email`을 선택합니다.
    - **Endpoint**: 테스트 알림을 받을 이메일 주소를 입력합니다.
    - **"Create subscription"**을 클릭합니다.
    - **구독 확인**: 이메일을 확인하고 제공된 링크를 클릭하여 구독을 확인합니다.

### 2. IAM 정책, 사용자, 액세스 키 만들기

1. **AWS 콘솔에서 IAM으로 이동합니다**.
    - [IAM 콘솔](https://console.aws.amazon.com/iam/home)로 이동합니다.

2. **새 정책을 만듭니다**.
    - **Policies** 페이지에서 **"Create policy"**를 선택합니다.
    - **"JSON"** 탭으로 전환하고 `Resource`를 SNS 토픽 ARN으로 바꾸어 다음 정책을 붙여 넣습니다.

        ```json
        {
          "Version": "2012-10-17",
          "Statement": [
            {
              "Effect": "Allow",
              "Action": ["sns:Publish", "sns:GetTopicAttributes"],
              "Resource": "arn:aws:sns:<region>:<account_id>:<topic_name>"
            }
          ]
        }
        ```

    - **"Next"**를 클릭하고 이름(예: `SNSPublishPolicy`)을 지정한 다음 **"Create policy"**를 클릭합니다.

3. **새 IAM 사용자를 만들고 정책을 할당합니다**
    - IAM 콘솔의 **Users** 페이지에서 **"Create user"**를 선택합니다.
    - **User name**을 입력합니다. 예: `alerting-sns-user`.
    - **"Next"**를 클릭합니다.
    - **Set permissions**에서 **"Attach policies directly"**를 선택합니다.
    - 앞에서 만든 정책(`SNSPublishPolicy`)을 검색하여 선택합니다.
    - **"Next"**를 클릭하고 **"Create user"**를 클릭합니다.

4. **액세스 키를 만듭니다**.
    - 새로 만든 사용자 안에서 **"Create access key"**를 클릭합니다.
    - 적절한 사용 사례를 선택합니다. 예: `Application running outside AWS`.
    - **"Next"**를 클릭하고 **"Create access key"**를 클릭합니다.
    - **자격 증명 저장**: 다음 단계에 필요한 **Access key ID**와 **Secret access key**를 기록해 둡니다.

### 3. Grafana에서 SNS 수신 지점 설정하기

아래 설정을 사용하고 자리 표시자를 이전 단계에서 만든 SNS 및 IAM 값으로 바꾸어 [수신 지점용 Amazon SNS 설정하기](#configure-amazon-sns-for-a-contact-point)의 단계를 따르세요.

- **The Amazon SNS API URL**: `https://sns.<region>.amazonaws.com`
- **Signature Version (sigv4)**:
    - **Region**: `<region>`
    - **Access Key**: `<YOUR_ACCESS_KEY>`.
    - **Secret Key**: `<YOUR_SECRET_ACCESS_KEY>`
- **SNS topic ARN**: `arn:aws:sns:<region>:<account_id>:<topic_name>`

[수신 지점을 테스트](../index.md#test-a-contact-point)하여 동작하는지 확인하거나 [알림을 활성화](../index.md#enable-notifications-for-a-contact-point)하세요.

## 추가 리소스

- [수신 지점 설정하기](../index.md)
- [Amazon SNS 문서](https://docs.aws.amazon.com/sns/index.html)
- [Amazon IAM 문서](https://docs.aws.amazon.com/iam/index.html)
- [Prometheus Alertmanager SNS 설정](https://prometheus.io/docs/alerting/configuration/#sns_config)
