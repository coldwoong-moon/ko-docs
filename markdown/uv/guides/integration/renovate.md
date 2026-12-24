<!-- 원문: https://docs.astral.sh/uv/guides/integration/renovate/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# Renovate

취약점에 노출되는 것을 피하고, 의존성 간의 비호환성을 줄이고, 너무 오래된 버전에서 업그레이드할 때 복잡해지는 것을
피하려면 의존성을 정기적으로 업데이트하는 것이 모범 사례로 여겨집니다.

[Renovate](https://github.com/renovatebot/renovate)는 uv를 지원합니다.

## `uv.lock` 출력

Renovate는 `uv.lock` 파일의 존재로 의존성 관리에 uv가 사용된다고 판단하고,
[프로젝트 의존성](../../concepts/projects/dependencies.md#project-dependencies),
[선택적 의존성](../../concepts/projects/dependencies.md#optional-dependencies),
[개발 의존성](../../concepts/projects/dependencies.md#development-dependencies)의 업그레이드를 제안합니다.
Renovate는 `pyproject.toml`과 `uv.lock` 파일을 모두 업데이트합니다.

[`lockFileMaintenance`](https://docs.renovatebot.com/configuration-options/#lockfilemaintenance) 옵션을
활성화하면 (예를 들어 전이 의존성을 업데이트하기 위해) lockfile을 정기적으로 새로 고칠 수도 있습니다:

```jsx title="renovate.json5"
{
  $schema: "https://docs.renovatebot.com/renovate-schema.json",
  lockFileMaintenance: {
    enabled: true,
  },
}
```

## 인라인 스크립트 메타데이터

Renovate는 [인라인 스크립트 메타데이터](../scripts.md#declaring-script-dependencies)로 정의한 의존성의 업데이트를
지원합니다.

어떤 Python 파일이 인라인 스크립트 메타데이터를 사용하는지 자동으로 감지할 수 없으므로, 다음과 같이
[`managerFilePatterns`](https://docs.renovatebot.com/configuration-options/#managerfilepatterns)를 사용하여
위치를 명시적으로 정의해야 합니다:

```jsx title="renovate.json5"
{
  $schema: "https://docs.renovatebot.com/renovate-schema.json",
  pep723: {
    managerFilePatterns: [
      "docs/build.py",
      "scripts/**/*.py",
    ],
  },
}
```

!!! note

    Renovate는 아직 스크립트와 연결된 lock 파일의 업데이트를
    지원하지 않습니다(https://github.com/renovatebot/renovate/issues/33591). 따라서 스크립트에 이 기능을 사용한다면 lock
    파일을 직접 업데이트해야 합니다.

## 의존성 쿨다운

[`exclude-newer`](https://docs.astral.sh/uv/reference/settings/#exclude-newer) 옵션을 사용한다면, uv가 의존성을 고정할 수 없는
풀 리퀘스트가 생기지 않도록 Renovate에서도 이에 해당하는
[`minimumReleaseAge`](https://docs.renovatebot.com/configuration-options/#minimumreleaseage) 옵션을 설정하는
것을 권장합니다.

예를 들어 `exclude-newer`를 `1 week`로 설정했다면 다음과 같이 설정할 수 있습니다:

```jsx title="renovate.json5"
{
  $schema: "https://docs.renovatebot.com/renovate-schema.json",

  // Enable only for PyPI.
  packageRules: [
    {
      matchDatasources: ["pypi"],
      minimumReleaseAge: "1 week",
    },
  ],

  // Or enable for every ecosystem.
  minimumReleaseAge: "1 week",
}
```
