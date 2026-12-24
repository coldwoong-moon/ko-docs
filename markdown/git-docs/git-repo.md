<!-- 원문: https://git-scm.com/docs/git-repo | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-repo(1)

## 이름

git-repo - 저장소에 대한 정보 가져오기

## 개요

```text
git repo info [--format=(lines|nul) | -z] [--all | <key>…]
git repo info --keys [--format=(lines|nul) | -z]
git repo structure [--format=(table|lines|nul) | -z]
```

## 설명

저장소에 대한 정보를 가져옵니다.

이 명령은 실험적입니다. 동작이 변경될 수 있습니다.

## 명령

`info [--format=(lines|nul) | -z] [--all | <key>...]`

:   현재 저장소의 메타데이터 관련 정보를 가져옵니다. 키를 기준으로 요청한 데이터만 반환합니다(아래의 ["정보 키"](#INFO_KEYS) 절 참고).

    값은 해당 키가 요청된 순서대로 반환됩니다. `--all` 플래그는 사용 가능한 모든 키의 값을 요청합니다.

    출력 형식은 `--format` 플래그로 선택할 수 있습니다. 두 가지 형식을 지원합니다.

    `lines`

    :   키와 값 사이의 구분자로 `=` 문자를 사용하여 키-값 쌍을 한 줄에 하나씩 출력합니다. "특이한" 문자를 포함하는 값은 구성 변수 `core.quotePath`([git-config(1)](git-config.md) 참고)에서 설명한 대로 따옴표로 묶습니다. 이것이 기본값입니다.

    `nul`

    :   `lines`와 비슷하지만, 키와 값 사이의 구분자로 줄바꿈 문자를 사용하고 각 값 뒤에 *NUL* 문자를 사용합니다. 이 형식은 `lines`보다 다른 애플리케이션이 파싱하기에 더 적합합니다. `lines` 형식과 달리 값은 절대 따옴표로 묶지 않습니다.

        `-z`는 `--format=nul`의 별칭입니다.

`info --keys [--format=(lines|nul) | -z]`

:   사용 가능한 모든 키를 한 줄에 하나씩 나열합니다. 출력 형식은 `--format` 플래그로 선택할 수 있습니다. 다음 형식을 지원합니다.

    `lines`

    :   키를 한 줄에 하나씩 출력합니다. 이것이 기본값입니다.

    `nul`

    :   `lines`와 비슷하지만 각 값 뒤에 *NUL* 문자를 사용합니다.

`structure [--format=(table|lines|nul) | -z]`

:   현재 저장소 구조에 대한 통계를 가져옵니다. 다음과 같은 종류의 정보를 보고합니다.

    - 유형별로 분류한 참조 수
    - 타입별로 분류한 도달 가능한 객체 수
    - 도달 가능한 객체의 타입별 압축 해제 총 크기
    - 도달 가능한 객체의 타입별 디스크 총 크기
    - 저장소에서 타입별로 가장 큰 도달 가능한 객체

        출력 형식은 `--format` 플래그로 선택할 수 있습니다. 세 가지 형식을 지원합니다.

        `table`

        :   저장소 통계를 사람이 보기 좋은 표로 출력합니다. 이 형식은 변경될 수 있으며 기계 파싱용이 아닙니다. 이것이 기본 형식입니다.

        `lines`

        :   출력의 각 줄에 저장소 통계의 키-값 쌍이 들어 있습니다. 키와 값 사이를 구분하는 데 *=* 문자를 사용합니다. "특이한" 문자를 포함하는 값은 구성 변수 `core.quotePath`([git-config(1)](git-config.md) 참고)에서 설명한 대로 따옴표로 묶습니다.

        `nul`

        :   `lines`와 비슷하지만, 키-값 쌍 사이를 구분하는 데 줄바꿈 대신 *NUL* 문자를 사용합니다. 또한 키와 값 사이의 구분자로 *=* 대신 줄바꿈 문자를 사용합니다. `lines` 형식과 달리 "특이한" 문자를 포함하는 값은 절대 따옴표로 묶지 않습니다.

            `-z`는 `--format=nul`의 별칭입니다.

## 정보 키 {#INFO_KEYS}

`git repo info`에서 값의 집합을 얻으려면 값을 식별하는 키를 제공해야 합니다. 다음은 사용 가능한 키와 각 키가 반환하는 값의 목록입니다.

`layout.bare`

:   베어 저장소이면 `true`, 그렇지 않으면 `false`입니다.

`layout.shallow`

:   얕은 저장소이면 `true`, 그렇지 않으면 `false`입니다.

`object.format`

:   저장소에서 사용하는 객체 형식(해시 알고리즘)입니다.

`objects.storageFormat`

:   `extensions.objectStorage`로 구성한, 저장소에서 사용하는 객체 저장 형식입니다. 유효한 값은 다음과 같습니다.

    `files[://<path>]`

    :   느슨한 객체와 팩 파일을 위한 형식입니다. 기본값입니다.

        선택적 페이로드를 전달하여 객체를 저장할 다른 파일 시스템 경로를 지정할 수 있습니다. 상대 경로는 `$GIT_COMMON_DIR`을 기준으로 해석됩니다. 페이로드를 제공하지 않으면 기본값은 `$GIT_COMMON_DIR/objects`입니다. `GIT_OBJECT_DIRECTORY`가 설정되어 있으면 페이로드는 무시됩니다.

`path.commondir.absolute`

:   Git 저장소의 공통 디렉터리(객체, 참조, 전역 구성을 담고 있는 공유 `.git` 디렉터리)의 정규 절대 경로입니다.

`path.commondir.relative`

:   현재 작업 디렉터리를 기준으로 한 Git 저장소 공통 디렉터리의 상대 경로입니다.

`path.gitdir.absolute`

:   Git 저장소 디렉터리(`.git` 디렉터리)의 정규 절대 경로입니다.

`path.gitdir.relative`

:   현재 작업 디렉터리를 기준으로 한 Git 저장소 디렉터리의 상대 경로입니다.

`path.index.absolute`

:   저장소의 현재 인덱스 파일의 정규 절대 경로입니다. `GIT_INDEX_FILE` 환경 재정의를 따릅니다. 저장소가 베어이거나 파일이 존재하지 않더라도 구성된 인덱스 경로를 반환합니다.

`path.index.relative`

:   현재 작업 디렉터리를 기준으로 한 저장소의 현재 인덱스 파일의 상대 경로입니다. `GIT_INDEX_FILE` 환경 재정의를 따릅니다. 저장소가 베어이거나 파일이 존재하지 않더라도 구성된 인덱스 경로를 반환합니다.

`path.prefix`

:   작업 트리의 루트에서 현재 작업 디렉터리까지의 경로입니다. 현재 작업 디렉터리가 작업 트리의 루트이면 빈 문자열을 반환합니다.

`path.superprojectworkingtree.absolute`

:   현재 저장소가 초기화된 서브모듈이면 상위 프로젝트의 작업 트리 루트의 정규 절대 경로입니다. 서브모듈 안이 아니면 빈 문자열을 출력합니다.

`path.superprojectworkingtree.relative`

:   현재 저장소가 초기화된 서브모듈이면 현재 작업 디렉터리를 기준으로 한 상위 프로젝트의 작업 트리 루트의 상대 경로입니다. 서브모듈 안이 아니면 빈 문자열을 출력합니다.

`path.workingtree.absolute`

:   저장소 작업 트리의 최상위 디렉터리의 정규 절대 경로입니다. 저장소가 베어이면 빈 문자열을 출력합니다.

`path.workingtree.relative`

:   현재 작업 디렉터리를 기준으로 한 저장소 작업 트리의 최상위 디렉터리의 상대 경로입니다. 저장소가 베어이면 빈 문자열을 출력합니다.

`references.storageFormat`

:   참조 저장 형식입니다. 유효한 값은 다음과 같습니다.

    `files`

    :   packed-refs가 있는 느슨한 파일을 위한 형식입니다. 기본값입니다.

    `reftable`

    :   reftable 형식입니다.

## 예제

- 현재 저장소의 참조 저장 형식을 가져옵니다.

    ```text
    git repo info references.storageFormat
    ```

- `nul` 형식을 사용하여 현재 저장소가 베어인지, 얕은 저장소인지를 가져옵니다.

    ```text
    git repo info --format=nul layout.bare layout.shallow
    ```

## 함께 보기

[git-rev-parse(1)](git-rev-parse.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
