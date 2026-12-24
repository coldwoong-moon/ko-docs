<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/configure-database-encryption/encrypt-secrets-using-google-cloud-kms/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Google Cloud KMS로 데이터베이스 시크릿 암호화하기

Google Cloud Key Management Service의 암호화 키를 사용하여 Grafana 데이터베이스의 시크릿을 암호화할 수 있습니다.

**사전 요구 사항:**

- KMS 키를 나열하고 만들 수 있으며 그 키에 접근할 서비스 계정을 만들 수 있는 권한이 있는 Google Cloud 계정
- Grafana [설정](../../../configure-grafana/index.md#configuration-file-location) 파일에 대한 접근 권한

1. Google Cloud KMS에서 [키링을 만듭니다](https://cloud.google.com/kms/docs/creating-keys#kms-create-key-ring-console).

2. 키링에서 [대칭 암호화 키를 만듭니다](https://cloud.google.com/kms/docs/creating-keys#create_a_key).

3. [서비스 계정을 만들고](https://cloud.google.com/iam/docs/creating-managing-service-accounts#creating) 역할을 할당합니다. Key Management Service로 시크릿을 암호화하고 복호화할 권한이 있는 사전 정의된 역할이나 사용자 정의 역할을 사용할 수 있습니다.

4. [서비스 계정 키를 만들고 그 JSON 파일을](https://cloud.google.com/iam/docs/creating-managing-service-account-keys#creating) 컴퓨터에 저장합니다. 예를 들어 `~/.config/gcloud/sample-project-credentials.json`으로 저장합니다.

5. Grafana 안에서 봉투 암호화를 켭니다.

6. Google Cloud KMS 세부 정보를 Grafana 설정 파일에 추가합니다. 운영 체제에 따라 다르지만 보통 이름은 `grafana.ini`입니다.
    <br><br>a. 설정 파일에 `[security.encryption.azurekv.<KEY-NAME>]` 형식의 이름으로 새 섹션을 추가합니다. 여기서 `<KEY-NAME>`은 다른 공급자 키 사이에서 이 키를 고유하게 식별하는 임의의 이름입니다.
    <br><br>b. 섹션을 다음 값으로 채웁니다.
    <br>
    - `key_id`: 암호화 키 ID이며, [키의 ID 가져오기](https://cloud.google.com/kms/docs/getting-resource-ids#getting_the_id_for_a_key_and_version)를 참고하세요.
    - `credentials_file`: 컴퓨터에 있는 서비스 계정 키 JSON 파일의 전체 경로.

    `grafana.ini` 파일의 Google Cloud KMS 공급자 섹션 예는 다음과 같습니다.

    ```
    # Example of Google Cloud KMS provider setup
    ;[security.encryption.googlekms.example-encryption-key]
    # Google Cloud KMS key ID
    key_id = 1234abcd-12ab-34cd-56ef-1234567890ab
    # Full path to a JSON file with a service account key
    credentials_file = ~/.config/gcloud/sample-project-credentials.json
    ```

7. `grafana.ini` 설정 파일의 `[security]` 섹션을 새로 만든 암호화 공급자 키로 업데이트합니다.

    ```
    [security]
    # previous encryption key, used for legacy alerts, decrypting existing secrets or used as default provider when external providers are not configured
    secret_key = AaaaAaaa
    # encryption provider key in the format <PROVIDER>.<KEY-NAME>
    encryption_provider = googlekms.example-encryption-key
    # list of configured key providers, space separated
    available_encryption_providers = googlekms.example-encryption-key
    ```

8. [Grafana를 다시 시작합니다](../../../start-restart-grafana.md).

9. (선택 사항) 명령줄에서 Grafana Enterprise의 루트 디렉터리로 이동하여 다음 명령으로 Grafana 데이터베이스 안의 모든 시크릿을 새 키로 다시 암호화합니다.

    `grafana cli admin secrets-migration re-encrypt`

    기존 시크릿을 다시 암호화하지 않으면 이전 암호화 키로 암호화된 상태로 남습니다. 사용자는 여전히 해당 시크릿에 접근할 수 있습니다.

    **> 참고:** 데이터베이스에 있는 시크릿(데이터 소스 등)의 수에 따라 이 과정을 완료하는 데 몇 분이 걸릴 수 있습니다. 이 과정이 실행되는 동안 사용자에게 오류가 발생할 수 있으며 알림이 전송되지 않을 수 있습니다.

    **> 참고:** 데이터 소스나 대시보드를 만들기 전에 Grafana를 처음 설정하면서 이 암호화 키를 업데이트하는 경우에는 Grafana에 마이그레이션할 시크릿이 없으므로 이 단계가 필요하지 않습니다.
