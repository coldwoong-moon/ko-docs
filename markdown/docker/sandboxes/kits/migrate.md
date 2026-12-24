<!-- 원문: https://docs.docker.com/sandboxes/kits/migrate/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 키트를 v2에서 v3로 마이그레이션하기

**제공 상태:** 얼리 액세스

키트의 `spec.yaml`에 `schemaVersion: "2"`가 있으면 v2 형식을 사용하는 것입니다. Docker의 `sbx/kit-skills` 믹스인은 키트의 소스 파일을 변환하는 `migrate-kit-to-v3` 스킬을 에이전트에 제공합니다.

## 키트 마이그레이션하기

`spec.yaml`이 있는 디렉터리에서 다음 명령을 실행해 마이그레이션 스킬과 함께 Claude Code를 시작합니다. `.`은 해당 디렉터리를 에이전트의 작업 공간으로 마운트합니다.

```console
$ sbx run sbx/claude --kit sbx/kit-skills . -- "Migrate the v2 kit to v3"
```

Codex를 사용하려면 `sbx/claude`를 `sbx/codex`로 바꾸세요. 이 작업 공간에 이미 샌드박스가 있다면 `.` 앞에 `--name kit-migration`을 추가해 스킬이 설치된 별도의 샌드박스를 만드세요.

에이전트의 변경 사항을 원래 `spec.yaml`과 비교해 검토하세요. [v3 디스크립터와 Dockerfile](author/index.md#how-the-files-work-together)이 키트에 필요한 도구, 시작 명령, 네트워크 접근, 자격 증명을 보존하는지 확인하세요.

## 마이그레이션한 키트 테스트하기

별도의 샌드박스를 만들어 [마이그레이션한 키트를 실행](../../sandboxes-cli/use-kits.md#run-a-kit)하세요. 기존 샌드박스는 원래 키트 구성을 유지합니다. 믹스인이 있는 워크로드를 사용한다면 테스트하기 전에 모든 v2 구성 요소를 마이그레이션하거나 교체하세요. 샌드박스의 모든 키트가 v3를 사용해야 합니다.

[환경 파일](../../sandboxes-cli/configuration/environment-files.md#add-mixins-to-a-built-in-agent)을 사용한다면 키트 참조를 업데이트하고 `schemaVersion: "1"`은 그대로 두세요. 환경 파일과 키트의 버전 번호는 서로 별개입니다.
