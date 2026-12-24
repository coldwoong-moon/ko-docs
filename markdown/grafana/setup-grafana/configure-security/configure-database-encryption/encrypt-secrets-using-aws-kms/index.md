<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/configure-database-encryption/encrypt-secrets-using-aws-kms/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# AWS KMS로 데이터베이스 시크릿 암호화하기

AWS Key Management Service의 암호화 키를 사용하여 Grafana 데이터베이스의 시크릿을 암호화할 수 있습니다.

**사전 요구 사항:**

- KMS 키를 보고 만들 수 있으며 그 키에 접근할 프로그래밍 방식 자격 증명을 만들 수 있는 권한이 있는 AWS 계정
- Grafana [설정](../../../configure-grafana/index.md#configuration-file-location) 파일에 대한 접근 권한

1. AWS Management Console이나 AWS KMS API를 사용하여 대칭 API 키를 만듭니다.
    <br><br>자세한 안내는 [키 만들기](https://docs.aws.amazon.com/kms/latest/developerguide/create-keys.html)를 참고하세요.

2. 키 ID를 가져옵니다.
    <br><br>AWS 용어로 이것은 키 ID, 키 ARN(Amazon Resource Name), 별칭 이름 또는 별칭 ARN일 수 있습니다. AWS에서 키 ID를 가져오는 방법에 대한 자세한 내용은 [키 ID와 키 ARN 찾기](https://docs.aws.amazon.com/kms/latest/developerguide/find-cmk-id-arn.html)를 참고하세요.

3. 만든 키를 볼 권한이 있는 [프로그래밍 방식 자격 증명](https://docs.aws.amazon.com/general/latest/gr/aws-sec-cred-types.html#access-keys-and-secret-access-keys)(접근 키 ID와 비밀 접근 키)을 만듭니다.
    <br><br>AWS에서는 [키 정책](https://docs.aws.amazon.com/kms/latest/developerguide/key-policies.html), [IAM 정책](https://docs.aws.amazon.com/kms/latest/developerguide/iam-policies.html), [권한 부여](https://docs.aws.amazon.com/kms/latest/developerguide/grants.html)를 사용하여 KMS 키에 대한 접근을 제어할 수 있습니다. [임시 자격 증명](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp_use-resources.html)을 만들 수도 있으며, 이 경우 접근 키 ID 및 비밀 접근 키와 함께 세션 토큰을 제공해야 합니다.

4. Grafana 안에서 봉투 암호화를 켭니다.
5. AWS KMS 세부 정보를 Grafana 설정 파일에 추가합니다. 운영 체제에 따라 다르지만 보통 이름은 `grafana.ini`입니다.
    <br><br>a. 설정 파일에 `[security.encryption.awskms.<KEY-NAME>]` 형식의 이름으로 새 섹션을 추가합니다. 여기서 `<KEY-NAME>`은 다른 공급자 키 사이에서 이 키를 고유하게 식별하는 임의의 이름입니다.
    <br><br>b. 섹션을 다음 값으로 채웁니다.
    <br>
    - `key_id`: KMS에 저장된 키에 대한 참조. 키 ID, 키 Amazon Resource Name(ARN), 별칭 이름 또는 별칭 ARN일 수 있습니다. 별칭을 사용하는 경우 접두사 `alias/`를 사용합니다. 다른 AWS 계정의 KMS 키를 지정하려면 해당 ARN이나 별칭을 사용합니다. AWS에서 키 ID를 가져오는 방법에 대한 자세한 내용은 [키 ID와 키 ARN 찾기](https://docs.aws.amazon.com/kms/latest/developerguide/find-cmk-id-arn.html)를 참고하세요.<br>

        | `key_id` 옵션 | 예제 값 |
        | --------------- | ----------------------------------------------------------------------------- |
        | 키 ID | `1234abcd-12ab-34cd-56ef-1234567890ab` |
        | 키 ARN | `arn:aws:kms:us-east-2:111122223333:key/1234abcd-12ab-34cd-56ef-1234567890ab` |
        | 별칭 이름 | `alias/ExampleAlias` |
        | 별칭 ARN | `arn:aws:kms:us-east-2:111122223333:alias/ExampleAlias` |

    - `access_key_id`: 이전에 생성한 AWS 접근 키 ID.
    - `secret_access_key`: 이전에 생성한 AWS 비밀 접근 키.
    - `region`: KMS 키를 만든 AWS 리전. 리전은 키의 ARN에 포함되어 있습니다. 예: `arn:aws:kms:*us-east-2*:111122223333:key/1234abcd-12ab-34cd-56ef-1234567890ab`

    `grafana.ini` 파일의 AWS KMS 공급자 섹션 예는 다음과 같습니다.

    ```
    # AWS key management service provider setup
    ;[security.encryption.awskms.example-encryption-key]
    # Reference to a KMS key - either key ID, key ARN, alias name, or ARN
    ;key_id = 1234abcd-12ab-34cd-56ef-1234567890ab
    # AWS access key ID
    ;access_key_id = AKIAIOSFODNN7EXAMPLE
    # AWS secret access key
    ;secret_access_key = wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
    # AWS region, for example eu-north-1
    ;region = eu-north-1
    ```

6. `grafana.ini` 설정 파일의 `[security]` 섹션을 새로 만든 암호화 공급자 키로 업데이트합니다.

    ```
    [security]
    # previous encryption key, used for legacy alerts, decrypting existing secrets or used as default provider when external providers are not configured
    secret_key = AaaaAaaa
    # encryption provider key in the format <PROVIDER>.<KEY_NAME>
    encryption_provider = awskms.example-encryption-key
    # list of configured key providers, space separated
    available_encryption_providers = awskms.example-encryption-key
    ```

7. [Grafana를 다시 시작합니다](../../../start-restart-grafana.md).

8. (선택 사항) 명령줄에서 Grafana의 루트 디렉터리로 이동하여 다음 명령으로 Grafana 데이터베이스 안의 모든 시크릿을 새 키로 다시 암호화합니다.

    `grafana cli admin secrets-migration re-encrypt`

    기존 시크릿을 다시 암호화하지 않으면 이전 암호화 키로 암호화된 상태로 남습니다. 사용자는 여전히 해당 시크릿에 접근할 수 있습니다.

    **> 참고:** 데이터베이스에 있는 시크릿(데이터 소스 등)의 수에 따라 이 과정을 완료하는 데 몇 분이 걸릴 수 있습니다. 이 과정이 실행되는 동안 사용자에게 오류가 발생할 수 있으며 알림이 전송되지 않을 수 있습니다.

    **> 참고:** 데이터 소스나 대시보드를 만들기 전에 Grafana를 처음 설정하면서 이 암호화 키를 업데이트하는 경우에는 Grafana에 마이그레이션할 시크릿이 없으므로 이 단계가 필요하지 않습니다.
