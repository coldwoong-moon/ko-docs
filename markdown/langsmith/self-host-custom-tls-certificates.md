<!-- 원문: https://docs.langchain.com/langsmith/self-host-custom-tls-certificates | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 지정 TLS 인증서 구성하기

이 가이드를 사용해 LangSmith의 TLS를 구성하세요. 먼저 내부 인증 기관(CA)을 마운트해, 데이터베이스나 외부 서비스 호출에서 배포가 시스템 전체에 걸쳐 올바른 루트를 신뢰하게 합니다. 그런 다음 지원되는 모델 제공자와 안전하게 통신하도록 [플레이그라운드](prompt-engineering-concepts.md#playground) 전용 mTLS를 구성할 수 있습니다.

이 페이지에서 다루는 내용은 다음과 같습니다.

- 데이터베이스 연결과 플레이그라운드 모델 호출에 TLS를 활성화하도록 시스템 전체에 [내부 인증 기관(CA) 마운트하기](#mount-internal-cas-for-tls)
- 플레이그라운드 전용 TLS 설정을 사용해 지원되는 모델 제공자와의 mTLS에 쓸 클라이언트 인증서/키 제공하기

## TLS를 위한 내부 CA 마운트하기 {#mount-internal-cas-for-tls}

!!! note

    아래 구성을 사용해 내부 CA를 마운트하려면 Helm 차트 버전 0.11.9 이상을 사용해야 합니다.

이 방법을 사용하면 LangSmith가 시스템 전체(플레이그라운드 모델 호출과 [데이터베이스/외부 서비스 연결](self-hosted.md#storage-services))에서 내부/공용 CA를 신뢰하게 됩니다.

1. 데이터베이스와 외부 서비스의 TLS에 필요한 모든 CA가 들어 있는 파일을 만듭니다. 배포가 프록시 없이 `beacon.langchain.com`과 직접 통신한다면 신뢰할 수 있는 공용 CA를 반드시 포함하세요. 이 파일에서 모든 인증서는 사이에 빈 줄을 두고 이어 붙여야 합니다.

    공용 루트를 포함해 데이터베이스의 인증서 체인이 이어지는 모든 루트를 포함하세요. 이 번들을 마운트하면 데이터베이스 마이그레이션 작업은 시스템 CA 저장소가 아니라 이 파일만 신뢰하므로, 공용 루트가 빠지면 애플리케이션이 계속 실행되더라도 업그레이드가 실패합니다. [LangSmith 관리형 ClickHouse](https://docs.langchain.com/langsmith/langsmith-managed-clickhouse#tls-certificates)를 사용한다면 ISRG Root X1을 추가하세요.

    ```
    -----BEGIN CERTIFICATE-----
    <PUBLIC_CA>
    -----END CERTIFICATE-----

    -----BEGIN CERTIFICATE-----
    <INTERNAL_CA>
    -----END CERTIFICATE-----

    ...
    ```

2. 이 파일의 내용을 담은 키가 있는 Kubernetes 시크릿을 만듭니다.

    ```bash
    kubectl create secret generic <SECRET_NAME> --from-file=<SECRET_KEY>=<CA_BUNDLE_FILE_PATH> -n <NAMESPACE>
    ```

3. 데이터베이스와 기타 외부 서비스의 TLS에 사용자 지정 CA를 사용한다면 LangSmith Helm 차트에 다음 값을 제공합니다.

    ```yaml title="Helm"
    config:
      customCa:
        secretName: <SECRET_NAME> # The name of the secret created in step 2.
        secretKey: <SECRET_KEY> # The key in the secret containing the CA bundle.

    clickhouse:
      external:
        tls: true # Only enable if you want TLS for Clickhouse.
    postgres:
      external:
        customTls: true # Only enable if you want TLS for Postgres.
    ```

4. TLS를 지원하는 연결 문자열을 사용해야 합니다.

    - Postgres

        : 끝에 `?sslmode=verify-full&sslrootcert=system`을 추가합니다.

    - Redis

        : 접두사로 `redis://` 대신 `rediss://`를 사용합니다.

## 모델 제공자에 사용자 지정 TLS 인증서 사용하기

!!! note

    이 기능은 현재 다음 모델 제공자에서만 사용할 수 있습니다.

    * Azure OpenAI
    * OpenAI
    * Custom(자체 사용자 지정 모델 서버). 자세한 내용은 [사용자 지정 모델 서버 문서](custom-endpoint.md)를 참고하세요.

    이 TLS 설정은 선택한 모델 제공자의 모든 호출(온라인 평가 포함)에 적용됩니다. 제공자가 상호 TLS(클라이언트 인증서/키)를 요구하거나 제공자 호출에 특정 CA로 신뢰를 재정의해야 할 때 사용하세요. 위에서 구성한 내부 CA 번들을 보완합니다.

플레이그라운드에서 모델 제공자에 연결할 때 사용자 지정 TLS 인증서를 사용할 수 있습니다. 자체 서명 인증서, 사용자 지정 인증 기관의 인증서, 상호 TLS 인증을 사용할 때 유용합니다.

사용자 지정 TLS 인증서를 사용하려면 다음 환경 변수를 설정하세요. 애플리케이션 설정을 구성하는 방법은 [셀프 호스팅 개요](self-hosted.md)를 참고하세요.

* [선택 사항] `LANGSMITH_PLAYGROUND_TLS_KEY`: PEM 형식의 개인 키. (마운트된 볼륨의) 파일 경로여야 합니다. 보통 상호 TLS 인증에만 필요합니다.
* [선택 사항] `LANGSMITH_PLAYGROUND_TLS_CERT`: PEM 형식의 인증서. (마운트된 볼륨의) 파일 경로여야 합니다. 보통 상호 TLS 인증에만 필요합니다.
* [선택 사항] `LANGSMITH_PLAYGROUND_TLS_CA`: PEM 형식의 사용자 지정 인증 기관(CA) 인증서. (마운트된 볼륨의) 파일 경로여야 합니다. `0.11.9`보다 낮은 helm 버전을 사용할 때만 이것으로 CA를 마운트하고, 그렇지 않으면 위의 [TLS를 위한 내부 CA 마운트하기](#mount-internal-cas-for-tls) 절을 사용하세요.

이러한 환경 변수를 설정한 뒤 플레이그라운드 **Settings** 페이지로 들어가 사용자 지정 TLS 인증서가 필요한 **Provider**를 선택하세요. 평소처럼 모델 제공자 구성을 설정하면 모델 제공자에 연결할 때 사용자 지정 TLS 인증서가 사용됩니다.
