<!-- 원문: https://anyio.readthedocs.io/en/stable/faq.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 자주 묻는 질문

## 왜 Curio는 백엔드로 지원되지 않나요?

[Curio](https://github.com/dabeaz/curio)는 v3.0 이전의 AnyIO에서 지원되었습니다. 다음 두 가지 이유로 지원이 중단되었습니다:

1. Curio의 인터페이스는 코루틴 함수만 [Curio](https://github.com/dabeaz/curio) 커널에 접근할 수 있도록 허용했습니다. 이로 인해 AnyIO도 자체 API 설계에서 이를 따라야 했고, 동기 콜백에 의존하는 기존 애플리케이션을 AnyIO를 사용하도록 조정하기가 어려웠습니다. 또한 같은 목적을 가진 함수(예: `Event.set()`)에서 Trio의 API와 일치시키려는 목표를 방해했습니다.
2. 유지 관리자가 AnyIO에서 [Curio](https://github.com/dabeaz/curio) 지원을 제거해 달라고 특별히 요청했습니다([issue 185](https://github.com/agronholm/anyio/issues/185)).

## 왜 Twisted는 백엔드로 지원되지 않나요?

[Twisted](https://twisted.org/)를 지원하기 위한 최소 요구 사항은 [sniffio](https://github.com/python-trio/sniffio)가 실행 중인 Twisted 이벤트 루프를 감지할 수 있는 것(그리고 [Twisted](https://twisted.org/)가 asyncio 리액터 위에서 실행되고 있는지 알 수 있는 것)입니다. 이는 현재 [sniffio](https://github.com/python-trio/sniffio)에서 지원되지 않으므로 AnyIO도 Twisted를 지원할 수 없습니다.

AnyIO의 Twisted 지원에 관심이 있다면 따라가 볼 수 있는 Twisted [이슈](https://github.com/twisted/twisted/pull/1263)가 있습니다.
