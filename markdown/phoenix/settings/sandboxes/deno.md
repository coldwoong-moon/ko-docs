<!-- 원문: https://arize.com/docs/phoenix/settings/sandboxes/deno | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Deno

Phoenix 서버 안에서 간단한 TypeScript 코드 평가자를 로컬로 실행합니다.

![Deno](../../../../phoenix/img/assets_svgs_deno.svg)

**Deno** 샌드박스는 정규식 일치, JSON 구문 분석, 점수 함수 같은 순수 로직 확인을 하는 **간단한 TypeScript 평가자**를 위한 **로컬 샌드박스**입니다. Phoenix 서버 안에서 로컬로 실행되고, 밀리초 단위로 시작하며, 자격 증명이 필요하지 않습니다.

[Settings → Sandboxes](../sandboxes.md)에서 설정하세요.

## 설정

`deno` 바이너리는 **`arizephoenix/phoenix` 컨테이너 안에** 포함되어 있으므로 컨테이너에서는 설치할 것이 없습니다. `pip install arize-phoenix`처럼 다른 방법으로 Phoenix를 실행한다면, `deno` 바이너리가 Phoenix를 실행하는 프로세스의 `PATH`에 있도록 Deno를 직접 설치하세요.

```bash
# macOS
brew install deno
# or, any platform:
curl -fsSL https://deno.land/install.sh | sh
```

Phoenix를 다시 시작한 다음 [**Settings → Sandboxes**](../sandboxes.md)를 엽니다. **Deno** 행에 **Available**이 표시되어야 합니다. "*Unavailable — Deno binary isn't installed*"가 표시되면 Phoenix 프로세스가 `PATH`에서 `deno`를 찾지 못한 것입니다. 플랫폼에 대한 자세한 내용은 [샌드박스 백엔드](https://arize.com/docs/phoenix/self-hosting/features/sandbox-runtimes#deno)를 참고하세요.

## 지원하는 기능

Deno 샌드박스는 제한된 로컬 프로세스에서 TypeScript를 실행합니다. 의도적으로 **독립적인 코드**로 제한되어 있습니다.

| 기능 | 지원 여부 |
| :-- | :-- |
| 환경 변수 | ❌ 지원 안 함. 호스팅 샌드박스를 사용하세요 |
| 네트워크 접근 | ❌ 지원 안 함. 호스팅 샌드박스를 사용하세요 |
| 서드파티 의존성 | ❌ 지원 안 함. 호스팅 샌드박스를 사용하세요 |

평가자에 위 기능 중 **하나라도** 필요하다면 Deno에서 실행할 수 없습니다. 대신 [호스팅 샌드박스](../sandboxes.md#local-vs-hosted-sandboxes)(E2B, Daytona, Vercel, Modal)를 사용하세요. 호스팅 샌드박스는 환경 변수, 외부로 나가는 네트워크 접근, 설치된 패키지를 완전히 지원하는 격리된 원격 VM에서 각 평가를 실행합니다.

## 신뢰할 수 없는 코드 실행하기

Deno 샌드박스는 엄격하게 제한되어 있지만 Phoenix 서버 프로세스에서 실행되므로 **격리된 인프라에서 신뢰할 수 없는 코드를 실행하는 것을 대체하지 못합니다**. 스크립트는 CPU와 메모리를 Phoenix와 공유하며, 보안 경계는 Deno 자체에 달려 있습니다. 검증할 수 없는 출처의 코드를 평가해야 한다면 [호스팅 샌드박스](../sandboxes.md#local-vs-hosted-sandboxes)를 사용하세요.

## 다음 단계

- [코드 평가자](../../evaluation/server-evals/code-evaluators.md): 이 샌드박스에서 실행되는 코드 평가자를 만듭니다.
- [샌드박스](../sandboxes.md): 샌드박스 제공자와 코드 평가자가 사용하는 설정입니다.
