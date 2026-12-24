<!-- 원문: https://docs.langchain.com/langsmith/aes-encryption | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 저장 데이터 AES 암호화 구성하기

Agent Server 데이터에 대해 내장 AES 암호화와 지연 키 순환을 구성합니다.

저장된 Agent Server 데이터를 암호화할 때는 내장 AES 암호화를 권장합니다. 테넌트별 키나 외부 키 관리 시스템이 필요한 경우에만 [사용자 지정 암호화 핸들러](custom-encryption.md)를 사용하세요.

## AES 암호화 구성하기

체크포인트 blob을 자동으로 암호화하려면 `LANGGRAPH_AES_KEY`를 설정합니다.

1. `langgraph.json`의 의존성에 `pycryptodome`을 추가합니다.

    ```json
    {
      "dependencies": [".", "pycryptodome"],
      "graphs": {
        "agent": "./agent.py:graph"
      }
    }
    ```

2. `LANGGRAPH_AES_KEY`를 AES-128, AES-192, AES-256에 각각 해당하는 16, 24, 32바이트 키로 설정합니다.

### JSON 필드 암호화하기

`LANGGRAPH_AES_JSON_KEYS`를 암호화할 JSON 키의 쉼표로 구분된 목록으로 설정합니다.

```bash
export LANGGRAPH_AES_KEY="your-16-24-or-32-byte-key"
export LANGGRAPH_AES_JSON_KEYS="api_key,secret_token,user_credentials"
```

이 키들은 스레드, 어시스턴트, 실행, 크론, 스토어 데이터의 어디에 나타나든 암호화됩니다.

!!! warning

    암호화된 필드는 검색하거나 필터링할 수 없습니다.

시스템 필드는 암호화할 수 없습니다: `langgraph_version`, `langgraph_api_version`, `langgraph_plan`, `langgraph_host`, `langgraph_api_url`, `langgraph_request_id`, `langgraph_auth_user_id`, `langgraph_auth_permissions`.

## AES 키 순환하기

!!! note

    AES 키 순환에는 Agent Server 버전 `0.17.0.dev3` 이상, `PREFER_GRPC_CHECKPOINTER=true`로 설정한 PostgreSQL 체크포인터, `LANGGRAPH_STORE_BACKEND=grpc`로 설정한 Go 스토어가 필요합니다. Python, 사용자 지정, SQLite, MongoDB 체크포인터는 순환을 지원하지 않습니다.

Agent Server는 `LANGGRAPH_AES_KEY`로 새 데이터를 암호화합니다. 키 봉투(key envelope)는 구성된 키 중 어떤 키가 각 값을 복호화하는지 식별합니다. Agent Server는 이전 키로 암호화된 데이터를 읽으면 평문을 반환하고, 저장된 값을 현재 키로 지연 재암호화합니다.

키를 순환하려면 다음과 같이 합니다.

1. 모든 레플리카에 현재 기본 키와 향후 사용할 키를 구성합니다.

    ```bash
    export LANGGRAPH_AES_KEY="your-current-16-24-or-32-byte-key"
    export LANGGRAPH_AES_FALLBACK_KEYS="your-future-16-24-or-32-byte-key"
    ```

2. 이 구성을 모든 레플리카에 배포합니다.
3. 모든 레플리카가 두 키로 모두 복호화할 수 있게 되면 `LANGGRAPH_AES_KEY`를 향후 사용할 키로 전환합니다.
4. 두 호환성 설정에 모두 이전 키를 유지합니다.

    ```bash
    export LANGGRAPH_AES_KEY="your-future-16-24-or-32-byte-key"
    export LANGGRAPH_AES_LEGACY_KEY="your-old-16-24-or-32-byte-key"
    export LANGGRAPH_AES_FALLBACK_KEYS="your-old-16-24-or-32-byte-key"
    ```

    `LANGGRAPH_AES_LEGACY_KEY`는 태그가 없는 과거 암호문을 복호화합니다. `LANGGRAPH_AES_FALLBACK_KEYS`는 이전 키로 만든 태그 있는 암호문을 복호화합니다.

5. 텔레메트리로 더 이상 필요하지 않다는 것이 확인될 때까지 이전 키를 구성된 상태로 유지합니다.

!!! warning

    - 모든 레플리카가 두 키로 모두 복호화할 수 있게 되기 전에는 절대 기본 키를 변경하지 마세요.
    - 지연 순환은 접근한 행만 업데이트합니다. 접근하지 않은 행과 compare-and-swap에 실패한 행에는 이전 암호문이 남을 수 있습니다.
    - 키를 너무 일찍 제거하면 보존된 데이터를 읽지 못하게 될 수 있습니다.
    - 키 봉투 암호문이 생기면 봉투를 지원하지 않는 Agent Server 버전은 이를 읽을 수 없습니다.

## 관련 문서

- [암호화 방식 선택하기](https://docs.langchain.com/langsmith/encryption)
- [사용자 지정 암호화 구성하기](custom-encryption.md)
