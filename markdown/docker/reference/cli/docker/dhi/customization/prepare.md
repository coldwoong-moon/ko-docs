<!-- 원문: https://docs.docker.com/reference/cli/docker/dhi/customization/prepare/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker dhi customization prepare

| 설명 | DHI 베이스 이미지 태그에서 새 사용자 지정 YAML 파일 준비 |
| - | - |
| **사용법** | `docker dhi customization prepare <dhi-repository> <tag>` |

## 설명

Docker Hardened Images에서 태그 세부 정보를 가져와 새 단일 또는 일괄 사용자 지정 YAML 파일을 준비합니다. create 명령에 사용할 수 있는 스캐폴드 YAML 파일이 만들어집니다.

단일 사용자 지정: DHI 소스 저장소와 태그를 위치 인수로 제공합니다.
docker dhi customization prepare golang 1.24-dev --destination myorg/dhi-golang

일괄 사용자 지정: {destination, tag-definition-id} 객체의 JSON 배열을 표준 입력으로 파이프합니다.
echo '[{"destination":"myorg/dhi-golang","tag-definition-id":"golang/alpine-3.23/1.24-dev"}]' \

```text
| docker dhi customization prepare --name my-custo
```

사용자 지정이 태그 정의에서 상속하는 값(환경 변수, 엔트리포인트, cmd, 계정, 작업 디렉터리)은 주석 처리된 상태로 나열됩니다. 빠져 있거나 주석 처리된 필드는 상속되며, 필드의 주석을 해제하면 상속된 값을 재정의합니다.

- 환경 변수, 레이블, 어노테이션은 키별로 재정의되며, 빠진 키는 그대로 상속됩니다.
- entrypoint와 cmd는 제공한 목록으로 완전히 대체됩니다.
- accounts는 하위 키별로 재정의되며, users 또는 groups 목록은 상속된 목록 전체를 대체합니다.
    일괄 사용자 지정도 같은 방식으로 상속하며, 각 대상은 자체 태그 정의와 병합됩니다.

이미지 스캐폴드는 압축을 권장 기본값인 ZSTD로 설정합니다. 이 설정은 선택 사항입니다. 압축을 설정하지 않으려면 해당 줄을 제거하고, 아니면 GZIP으로 변경합니다.

파일과 심볼릭 링크 경로는 절대 경로여야 합니다.

Helm 차트의 경우 차트의 모든 참조가 dhi.io를 가리키는 상태로 variable_mappings 아래에 나열됩니다. 참조가 다른 곳을 가리키게 하려면 해당 repository의 주석을 해제하고 tag_definition_id(미러링된 이미지의 다른 태그 정의) 또는 customization_id(사용자 지정) 중 하나의 주석을 해제합니다. 하위 차트는 사용자 지정이나 dhi.io만 가리킬 수 있습니다. 변수 이름은 변경하지 마세요.

사용자 지정의 이름은 생성한 후에 변경할 수 없습니다. edit는 기존 이름과 다른 이름을 무시합니다.

스캐폴드는 표준 출력에 기록됩니다. 필요하면 파일로 리디렉션합니다.
docker dhi customization prepare golang 1.24-dev > customization.yaml

사용 가능한 소스 저장소를 보려면 'docker dhi customization list'를 실행하거나, 셸 자동 완성을 사용해 저장소 이름과 태그를 찾습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-d, --destination` |  | 대상 저장소(예: myorg/dhi-golang) |
| `-n, --name` |  | 사용자 지정의 이름 |
