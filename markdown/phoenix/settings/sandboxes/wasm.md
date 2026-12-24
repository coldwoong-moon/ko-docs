<!-- 원문: https://arize.com/docs/phoenix/settings/sandboxes/wasm | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# WebAssembly

Phoenix 서버 안에서 간단한 Python 코드 평가자를 로컬로 실행합니다.

![WebAssembly](../../../../phoenix/img/assets_svgs_wasm.svg)

**WebAssembly** 샌드박스는 정규식 일치, JSON 구문 분석, 점수 함수 같은 순수 로직 확인을 하는 **간단한 Python 평가자**를 위한 **로컬 샌드박스**입니다. Phoenix 서버 안에서 로컬로 실행되고, 밀리초 단위로 시작하며, 자격 증명이 필요하지 않습니다.

[Settings → Sandboxes](../sandboxes.md)에서 설정하세요.

## 지원하는 기능

WebAssembly 샌드박스는 Phoenix 서버의 격리된 [WebAssembly](https://webassembly.org/) 런타임에서 Python을 실행합니다. 의도적으로 **독립적인 코드**로 제한되어 있습니다.

| 기능 | 지원 여부 |
| :-- | :-- |
| 환경 변수 | ❌ 지원 안 함. 호스팅 샌드박스를 사용하세요 |
| 네트워크 접근 | ❌ 지원 안 함. 호스팅 샌드박스를 사용하세요 |
| 서드파티 의존성 | ❌ 지원 안 함. 호스팅 샌드박스를 사용하세요 |

평가자에 위 기능 중 **하나라도** 필요하다면 WebAssembly에서 실행할 수 없습니다. 대신 [호스팅 샌드박스](../sandboxes.md#local-vs-hosted-sandboxes)(E2B, Daytona, Vercel, Modal)를 사용하세요. 호스팅 샌드박스는 환경 변수, 외부로 나가는 네트워크 접근, 설치된 패키지를 완전히 지원하는 격리된 원격 VM에서 각 평가를 실행합니다.

## 신뢰할 수 없는 코드 실행하기

WebAssembly는 엄격하게 격리된 환경 안에서 Python 인터프리터를 실행합니다. 메모리는 분할되고 스크립트에는 파일 시스템, 네트워크, 운영 체제에 대한 기본 접근 권한이 없습니다. 샌드박스는 여전히 Phoenix 서버 프로세스에서 실행되므로 스크립트가 CPU와 메모리를 Phoenix와 공유합니다. 전체 보안 모델은 WebAssembly의 [보안](https://webassembly.org/docs/security/) 문서를 참고하세요.

## 다음 단계

- [코드 평가자](../../evaluation/server-evals/code-evaluators.md): 이 샌드박스에서 실행되는 코드 평가자를 만듭니다.
- [샌드박스](../sandboxes.md): 샌드박스 제공자와 코드 평가자가 사용하는 설정입니다.
