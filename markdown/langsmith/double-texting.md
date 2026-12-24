<!-- 원문: https://docs.langchain.com/langsmith/double-texting | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 더블 텍스팅

!!! info

    **사전 요구 사항**

    * [Agent Server](agent-server.md)

사용자가 의도하지 않은 방식으로 그래프와 상호작용하는 경우가 많습니다.
예를 들어 사용자가 메시지를 하나 보내고 그래프 실행이 끝나기 전에 두 번째 메시지를 보낼 수 있습니다.
더 일반적으로는 첫 번째 실행이 끝나기 전에 그래프를 두 번째로 호출할 수 있습니다.
이를 "더블 텍스팅"(double texting)이라고 합니다.

[Enqueue](#enqueue-default)는 [Agent Server](agent-server.md)에서 실행을 만들 때의 기본 더블 텍스팅(멀티태스킹) 전략입니다.

!!! note

    더블 텍스팅은 LangSmith Agent Server의 기능입니다. [LangGraph 오픈 소스 프레임워크](https://docs.langchain.com/oss/python/langgraph/overview)에서는 사용할 수 없습니다.

![첫 번째 실행과 두 번째 실행에 대한 더블 텍스팅 전략: Reject는 첫 번째만 유지하고, Enqueue는 두 번째를 나중에 실행하고, Interrupt는 첫 번째를 멈추고 두 번째를 실행하며, Rollback은 첫 번째를 되돌리고 두 번째로 다시 실행합니다.](../../langsmith/img/double-texting.png.webp)

## 대기열에 넣기(Enqueue, 기본값)

이 옵션은 새 입력을 처리하기 전에 현재 실행이 끝나도록 합니다. 들어오는 요청은 대기열에 들어가고 앞선 실행이 완료되면 순차적으로 실행됩니다.

enqueue 더블 텍스팅 옵션을 설정하는 방법은 [사용 안내](enqueue-concurrent.md)를 참고하세요.

## 거부(Reject)

이 옵션은 현재 실행이 진행 중인 동안 추가로 들어오는 실행을 거부하고 동시 실행이나 더블 텍스팅을 방지합니다.

reject 더블 텍스팅 옵션을 설정하는 방법은 [사용 안내](reject-concurrent.md)를 참고하세요.

## 중단(Interrupt)

이 옵션은 현재 실행을 중지하고 가장 최근에 저장된 체크포인트를 보존합니다. Agent Server는 그 상태에서 새 사용자 입력으로 새 실행을 시작합니다.

이 옵션을 사용할 때는 그래프가 잠재적인 경계 사례를 고려해야 합니다. 예를 들어 중단 시점에 도구 호출이 시작되었지만 아직 완료되지 않았을 수 있습니다. 이런 경우 해결되지 않은 작업을 피하려면 부분적인 도구 호출을 처리하거나 제거해야 할 수 있습니다.

interrupt 더블 텍스팅 옵션을 설정하는 방법은 [사용 안내](interrupt-concurrent.md)를 참고하세요.

## 롤백(Rollback)

이 옵션은 현재 실행을 멈추고 초기 실행 입력을 포함한 모든 진행 상황을 되돌린 다음 새 사용자 입력을 처리합니다. 새 입력은 초기 상태에서 시작하는 새로운 실행으로 취급됩니다.

rollback 더블 텍스팅 옵션을 설정하는 방법은 [사용 안내](rollback-concurrent.md)를 참고하세요.
