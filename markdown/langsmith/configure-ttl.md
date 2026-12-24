<!-- 원문: https://docs.langchain.com/langsmith/configure-ttl | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 애플리케이션에 TTL 추가하기

!!! tip

    **사전 요구 사항**
    이 안내는 [LangSmith](observability.md), [영속성](https://docs.langchain.com/oss/python/langgraph/persistence), [스레드 간 영속성](https://docs.langchain.com/oss/python/langgraph/stores) 개념에 익숙하다고 가정합니다.

LangSmith는 [체크포인트](https://docs.langchain.com/oss/python/langgraph/checkpointers#checkpoints)(스레드 상태)와 [스레드 간 메모리](https://docs.langchain.com/oss/python/langgraph/stores)(스토어 항목)를 모두 저장합니다. [`langgraph.json`](application-structure.md#configuration-file)에 TTL(Time-to-Live) 정책을 설정하면 이 데이터의 수명 주기를 자동으로 관리해 데이터가 무한정 쌓이는 것을 막을 수 있습니다.

## 스레드와 체크포인트 TTL 설정하기

체크포인트는 대화 스레드의 상태를 캡처합니다. TTL을 설정하면 만료된 데이터가 자동으로 삭제되거나 정리됩니다.

`langgraph.json` 파일에 `checkpointer.ttl` 설정을 추가합니다.

```json
{
  "dependencies": ["."],
  "graphs": {
    "agent": "./agent.py:graph"
  },
  "checkpointer": {
    "ttl": {
      "strategy": "delete",
      "sweep_interval_minutes": 60,
      "default_ttl": 43200
    }
  }
}
```

- `strategy`: 만료 시 수행할 작업을 지정합니다. 기본값은 `"delete"`입니다.

    - `"delete"`: TTL이 만료되면 연결된 모든 실행 및 체크포인트 데이터를 포함해 스레드 전체를 제거합니다.
    - `"keep_latest"`: 스레드와 최신 체크포인트는 유지하지만, 이후 실행에 필요하지 않은 이전 체크포인트 데이터는 삭제합니다.

- `sweep_interval_minutes`: 시스템이 만료된 체크포인트를 확인하는 주기를 분 단위로 정의합니다. 기본값은 5분입니다.
- `default_ttl`: 기본 TTL 기간을 분 단위로 설정합니다(예: 43200분 = 30일). `delete` 기간은 TTL이 적용될 때 시작되며 활동이 있어도 갱신되지 않습니다. `keep_latest` 기간은 실행이 끝나거나 스레드 상태가 업데이트될 때 갱신됩니다. 생략하면 스레드는 기본적으로 만료되지 않습니다.
- `sweep_limit`: (*Agent server v0.8+*) 스위퍼가 한 번의 반복에서 처리할 스레드 수를 설정합니다. 기본값은 `10000`(Agent server v0.12+) 또는 `1000`(Agent server v0.8-0.11)입니다.

!!! note

    전역 TTL 설정은 새 스레드에 적용됩니다. `delete` 전략은 기존 스레드에 소급 적용되지 않습니다. `keep_latest` 전략은 실행이 끝나거나 상태가 업데이트된 뒤에 기존 스레드에 적용되며, 비활성 상태인 기존 스레드는 변경되지 않습니다.

## 스토어 항목 TTL 설정하기

스토어 항목을 사용하면 스레드 간에 데이터를 유지할 수 있습니다. 스토어 항목에 TTL을 설정하면 오래된 데이터를 제거해 메모리를 관리하는 데 도움이 됩니다.

`langgraph.json` 파일에 `store.ttl` 설정을 추가합니다.

```json
{
  "dependencies": ["."],
  "graphs": {
    "agent": "./agent.py:graph"
  },
  "store": {
    "ttl": {
      "refresh_on_read": true,
      "sweep_interval_minutes": 120,
      "default_ttl": 10080
    }
  }
}
```

- `refresh_on_read`: (선택 사항, 기본값 `true`) `true`이면 `get`이나 `search`로 항목에 접근할 때 만료 타이머가 재설정됩니다. `false`이면 TTL은 `put`에서만 갱신됩니다.
- `sweep_interval_minutes`: (선택 사항, 기본값 `5`) 시스템이 만료된 항목을 확인하는 주기를 분 단위로 정의합니다.
- `default_ttl`: (선택 사항) 스토어 항목의 기본 수명을 분 단위로 설정합니다(예: 10080분 = 7일). 이 설정을 배포한 뒤에 만든 항목에만 적용되며 기존 항목은 변경되지 않습니다. 오래된 항목을 정리해야 하면 직접 삭제하세요. 생략하면 항목은 기본적으로 만료되지 않습니다.

## TTL 설정 결합하기

같은 `langgraph.json` 파일에 체크포인트와 스토어 항목의 TTL을 모두 설정해 데이터 유형마다 다른 정책을 지정할 수 있습니다. 예를 들면 다음과 같습니다.

```json
{
  "dependencies": ["."],
  "graphs": {
    "agent": "./agent.py:graph"
  },
  "checkpointer": {
    "ttl": {
      "strategy": "delete",
      "sweep_interval_minutes": 60,
      "default_ttl": 43200
    }
  },
  "store": {
    "ttl": {
      "refresh_on_read": true,
      "sweep_interval_minutes": 120,
      "default_ttl": 10080
    }
  }
}
```

## 스레드별 TTL 설정하기

[스레드별로 TTL 설정](https://reference.langchain.com/python/langsmith/deployment-sdk)을 적용할 수 있습니다.

```python
thread = await client.threads.create(
    ttl={
        "strategy": "delete",
        "ttl": 43200  # 30 days in minutes
    }
)
```

!!! note

    스레드 수준 TTL은 해당 스레드의 기본 TTL을 재정의하며 위에서 설명한 전략 동작을 사용합니다.

## 런타임 재정의

스토어 항목의 경우 `put`에 `ttl`을 전달해 기본 수명을 재정의합니다. `get`이나 `search`에 `refresh_ttl`을 전달하면 읽기가 만료 시각을 갱신할지 제어할 수 있습니다.

## 배포 과정

`langgraph.json`에 TTL을 설정한 뒤 변경 사항을 적용하려면 LangGraph 애플리케이션을 배포하거나 다시 시작하세요. 로컬 개발에는 [`langgraph dev`](local-dev-testing.md#langgraph-dev)를, Docker 배포에는 [`langgraph up`](local-dev-testing.md#langgraph-up)을 사용합니다.

그 밖에 설정할 수 있는 옵션에 대한 자세한 내용은 [LangGraph CLI 레퍼런스 페이지](cli.md#configuration-file)를 참고하세요.
