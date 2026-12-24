<!-- 원문: https://docs.astral.sh/uv/guides/integration/dependabot/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# Dependabot

취약점에 노출되는 것을 피하고, 의존성 간의 비호환성을 줄이고, 너무 오래된 버전에서 업그레이드할 때 복잡해지는 것을
피하려면 의존성을 정기적으로 업데이트하는 것이 모범 사례로 여겨집니다.

Dependabot은 uv 지원을 발표했지만 아직 작동하지 않는 사용 사례가 몇 가지 있습니다. 진행 상황은
[astral-sh/uv#2512](https://github.com/astral-sh/uv/issues/2512)를 참조하세요.

Dependabot은 `uv.lock` 파일의 업데이트를 지원합니다. 활성화하려면 `dependabot.yml`의 `updates` 목록에 uv
`package-ecosystem`을 추가하세요:

```yaml title="dependabot.yml"
version: 2

updates:
  - package-ecosystem: "uv"
    directory: "/"
    schedule:
      interval: "weekly"
```

## 의존성 쿨다운

[`exclude-newer`](https://docs.astral.sh/uv/reference/settings/#exclude-newer) 옵션을 사용한다면, uv가 의존성을 고정할 수 없는
풀 리퀘스트가 생기지 않도록 Dependabot에서도 이에 해당하는
[`cooldown`](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference#cooldown-)
옵션을 설정하는 것을 권장합니다.

예를 들어 `exclude-newer`를 `1 week`로 설정했다면 다음과 같이 설정할 수 있습니다:

```yaml title="dependabot.yml"
version: 2

updates:
  - package-ecosystem: "uv"
    directory: "/"
    schedule:
      interval: "weekly"
    cooldown:
      default-days: 7
```
