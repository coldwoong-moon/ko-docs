<!-- 원문: https://arize.com/docs/phoenix/self-hosting/misc/frequently-asked-questions | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 자주 묻는 질문

## 디스크에 쓸 때 권한이 거부되는 문제

일부 phoenix 컨테이너는 nonroot로 실행되므로 마운트된 디스크에 대한 쓰기 권한을 명시적으로 부여해야 합니다([https://kubernetes.io/docs/tasks/configure-pod-container/security-context/](https://kubernetes.io/docs/tasks/configure-pod-container/security-context/) 참고). 이를 피하기 위해 Phoenix 4.1.3 이상은 기본적으로 root로 실행됩니다. 다만 이미지의 `debug`와 `nonroot` 변형도 있습니다.

??? note "에어갭 배포를 위해 Phoenix를 어떻게 설정하나요?"

    Phoenix가 스스로 공용 인터넷 요청을 하지 않도록 `PHOENIX_ALLOW_EXTERNAL_RESOURCES`를 `false`로 설정하세요. 이 설정은 Google Fonts, 텔레메트리, PXI의 문서 조회와 웹 및 GitHub 접근, WebAssembly 샌드박스 런타임 다운로드, 기본 제공 모델 가격의 일일 가져오기, 웹 인터페이스의 GitHub 스타 수와 업데이트 확인을 끕니다. 설정하지 않으면 차단된 요청 때문에 UI 로딩이 10~20초 지연될 수 있습니다. LLM 제공자와 호스팅 샌드박스처럼 직접 설정한 서비스는 영향을 받지 않습니다. WebAssembly 샌드박스를 오프라인에서 사용하려면 `PHOENIX_WASM_BINARY_PATH`를 런타임의 로컬 사본으로 설정하세요.

    **Docker 예:**

    ```yaml
    services:
      phoenix:
        image: arizephoenix/phoenix:latest # Must be version 11.15.0 or later
        ports:
          - 6006:6006
          - 4317:4317
        environment:
          - PHOENIX_ALLOW_EXTERNAL_RESOURCES=false
    ```

    **환경 변수:**

    ```bash
    export PHOENIX_ALLOW_EXTERNAL_RESOURCES=false
    ```

    !!! info

        `PHOENIX_ALLOW_EXTERNAL_RESOURCES` 환경 변수는 Phoenix 버전 11.15.0에서 추가되었습니다. 기본값은 `true`이며, 외부 네트워크에 접근할 수 없는 에어갭 배포에서만 `false`로 설정하면 됩니다.

??? note "트레이스 자동 보관과 정리를 어떻게 설정하나요?"

    Phoenix는 저장소를 관리하고 데이터 보관 요구 사항을 준수하는 데 도움이 되도록 자동 트레이스 보관 정책을 지원합니다. `PHOENIX_DEFAULT_RETENTION_POLICY_DAYS` 환경 변수를 사용해 배포 시점에 기본 보관 정책을 설정할 수 있습니다.

    **기본 설정:**

    환경 변수를 트레이스를 보관할 일수로 설정하세요.

    ```bash
    # Keep traces for 30 days
    export PHOENIX_DEFAULT_RETENTION_POLICY_DAYS=30

    # Keep traces for 7 days
    export PHOENIX_DEFAULT_RETENTION_POLICY_DAYS=7

    # Infinite retention (default)
    export PHOENIX_DEFAULT_RETENTION_POLICY_DAYS=0
    ```

    **Docker 예:**

    ```yaml
    services:
      phoenix:
        image: arizephoenix/phoenix:latest
        ports:
          - 6006:6006
          - 4317:4317
        environment:
          - PHOENIX_DEFAULT_RETENTION_POLICY_DAYS=30
    ```

    **Kubernetes/Helm 예:**

    ```yaml
    # values.yaml
    database:
      defaultRetentionPolicyDays: 30
    ```

    **요점:**

    - **기본값은 0입니다**(무기한 보관). 트레이스가 자동으로 삭제되지 않습니다
    - 기본적으로 **모든 프로젝트에 적용되지만**, 개별 프로젝트는 Phoenix UI에서 재정의할 수 있습니다
    - **정리는** 설정된 일정에 따라 **매주 실행됩니다**(기본값은 일요일 자정)
    - **기본 정책에만 영향을 줍니다**. 특정 프로젝트를 위한 사용자 지정 보관 정책은 계속 만들 수 있습니다
    - **이 설정을 변경하면** 기본 정책이 업데이트되지만 기존의 프로젝트별 정책에는 영향을 주지 않습니다

    더 고급 보관 정책 설정과 프로젝트별 설정은 [데이터 보관 문서](../../settings/data-retention.md)를 참고하세요.

    !!! warning

        프로덕션에서 보관 정책을 설정할 때는 주의하세요. 삭제된 트레이스는 복구할 수 없습니다. 항상 비프로덕션 환경에서 보관 정책 설정을 먼저 테스트하세요.
