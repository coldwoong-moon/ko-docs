<!-- 원문: https://pip.pypa.io/en/stable/cli/pip_config.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# pip config

## 사용법

Unix/macOSWindows

```python
python -m pip config [<file-option>] list
python -m pip config [<file-option>] [--editor <editor-path>] edit

python -m pip config [<file-option>] get command.option
python -m pip config [<file-option>] set command.option value
python -m pip config [<file-option>] unset command.option
python -m pip config [<file-option>] debug
```

```python
py -m pip config [<file-option>] list
py -m pip config [<file-option>] [--editor <editor-path>] edit

py -m pip config [<file-option>] get command.option
py -m pip config [<file-option>] set command.option value
py -m pip config [<file-option>] unset command.option
py -m pip config [<file-option>] debug
```

## 설명

로컬 및 전역 구성을 관리합니다.

하위 명령:

- list: 활성 구성(또는 지정한 파일의 구성)을 나열합니다
- edit: 편집기에서 구성 파일을 편집합니다
- get: command.option과 연결된 값을 가져옵니다
- set: command.option=value를 설정합니다
- unset: command.option과 연결된 값을 설정 해제합니다
- debug: 구성 파일과 그 아래에 정의된 값을 나열합니다

구성 키는 점으로 구분된 명령과 옵션 이름이어야 하며, 특수 접두사 “global”은 모든 명령에 영향을 줍니다. 예를 들어 “pip config set global.index-url <https://example.org/>”는 모든 명령의 인덱스 url을 구성하지만, “pip config set download.timeout 10”은 “pip download” 명령에 대해서만 10초 타임아웃을 구성합니다.

--user, --global, --site 중 어느 것도 전달하지 않으면, 활성화된 가상 환경이 있고 파일이 존재하는 경우 가상 환경 구성 파일을 사용합니다. 그렇지 않으면 모든 수정은 기본적으로 사용자 파일에 적용됩니다.

## 옵션

**--editor <editor>**
  파일을 편집하는 데 사용할 편집기. 제공하지 않으면 VISUAL 또는 EDITOR 환경 변수를 사용합니다.

  (환경 변수: `PIP_EDITOR`)

**--global**
  시스템 전체 구성 파일만 사용합니다

  (환경 변수: `PIP_GLOBAL`)

**--user**
  사용자 구성 파일만 사용합니다

  (환경 변수: `PIP_USER`)

**--site**
  현재 환경의 구성 파일만 사용합니다

  (환경 변수: `PIP_SITE`)
