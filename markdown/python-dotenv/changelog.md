<!-- 원문: https://saurabh-kumar.com/python-dotenv/changelog/ | python-dotenv 1.2.4 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 변경 이력

이 프로젝트의 모든 주요 변경 사항은 이 파일에 기록됩니다.

형식은 [Keep a Changelog](https://keepachangelog.com/en/1.0.0/)를 기반으로 하며, 이
프로젝트는 [유의적 버전](https://semver.org/spec/v2.0.0.html)을 따릅니다.

## [Unreleased]

## [1.2.4] - 2026-10-01

### 수정

- 빈 문자열 값(`KEY=`)에 대해 `dotenv get`이 더 이상 코드 1로 종료되지 않습니다. by [@ShamikOfficial] in [#700]
- 따옴표 없는 빈 값 뒤에 인라인 주석이 오는 경우(예: `KEY= # comment`) 이제 주석 텍스트가 아니라 빈 문자열로 구문 분석합니다. by [@Noethix55555] in [#663]
- `dotenv run --no-override`는 이제 `load_dotenv(override=False)`와 같은 우선순위로 변수 참조를 확장합니다. 따라서 `${BASE}/suffix` 같은 값은 `.env` 파일에 있는 것 대신 환경에 이미 있는 `BASE`를 사용합니다. by [@ROTl24] in [#698]

## [1.2.3] - 2026-08-16

### 수정

- `.env` 파일 내용 맨 앞의 UTF-8 BOM을 제거하여, 파일이 BOM과 함께 저장되었을 때(예: Windows의 일부 JetBrains IDE) 첫 번째 변수가 더 이상 조용히 유실되지 않습니다. by [@h1whelan] in [#640]
- `set_key`가 이제 백슬래시를 이스케이프하므로, 백슬래시가 포함된 값(Windows 경로, 정규 표현식)이 쓰기/읽기 왕복 후에도 유지됩니다. 이스케이프된 백슬래시로 끝나는 따옴표로 묶인 값은 더 이상 이스케이프된 따옴표로 잘못 구문 분석되지 않습니다. 이전에는 이 때문에 뒤따르는 줄들이 값에 삼켜졌습니다. by [@dchaudhari7177] in [#680]
- 명령을 지정하지 않으면 `dotenv run`이 이제 트레이스백 대신 이해하기 쉬운 오류를 출력합니다. by [@bbc2] in [#606]
- 빈 `.env` 파일의 구문 분석 결과를 캐시하여, `dotenv_values`/`load_dotenv`를 반복해서 호출해도 더 이상 파일을 다시 읽지 않습니다. by [@ReinerBRO] in [#638]

## [1.2.2] - 2026-03-01

### 추가

- 프리 스레드(3.14t) 빌드를 포함한 Python 3.14 지원을 추가했습니다. (#588)

### 변경

- `dotenv run` 명령이 이제 플래그를 지정한 명령에 직접 전달합니다. by [@bbc2] in [#607]
- 재정의 동작과 레퍼런스 페이지에 관한 문서를 더 명확하게 개선했습니다.
- PyPy 지원을 버전 3.11로 업데이트했습니다.
- FIFO 파일 지원에 대한 문서를 추가했습니다.
- Python 3.9 지원을 중단했습니다.

### 수정

- 심볼릭 링크를 다룰 때의 `set_key`와 `unset_key` 동작을 개선했습니다. by [@bbc2] in [790c5c0]
- 패키지 메타데이터의 라이선스 지정자를 바로잡고 누락된 Python 3.14 분류자를 추가했습니다. by [@JYOuyang] in [#590]

### 호환성이 깨지는 변경

- `dotenv.set_key`와 `dotenv.unset_key`는 일부 상황에서 심볼릭 링크를
  따라갔습니다. 이제는 그렇지 않습니다. 모든 경우에 그 동작을 되살리려면
  `follow_symlinks=True`를 사용해야 합니다.

- CLI에서 `set`과 `unset`은 일부 상황에서 심볼릭 링크를 따라갔습니다. 이제는
  그렇지 않습니다.

- `dotenv.set_key`, `dotenv.unset_key`와 CLI 명령 `set`, `unset`은
  일부 상황에서 수정한 .env 파일의 파일 모드를 `0o600`으로 재설정했습니다.
  이제는 그렇지 않으며, 파일의 원래 모드가 유지됩니다. 파일을 새로
  만들어야 했거나 일반 파일이 아니었다면 모드 `0o600`을
  사용합니다.

## [1.2.1] - 2025-10-26

- 더 많은 구성을 `pyproject.toml`로 옮기고 `setup.cfg`를 제거했습니다.
- FIFO에서 `.env`를 읽는 기능(Unix) 지원을 추가했습니다. by [@sidharth-sudhir] in [#586]

## [1.2.0] - 2025-10-26

- `build`와 `pyproject.toml`을 사용하도록 빌드 시스템을 PEP 517 및 PEP 518 방식으로 업그레이드했습니다. by [@EpicWink] in [#583]
- Python 3.14 지원을 추가했습니다. by [@23f3001135] in [#579]
- `PYTHON_DOTENV_DISABLED` 환경 변수로 `load_dotenv()`를 비활성화하는 기능을 추가했습니다. by [@matthewfranglen] in [#569]

## [1.1.1] - 2025-06-24

### 수정

- CLI: Python 3.13에서 `find_dotenv`가 안정적으로 작동하도록 했습니다. by [@theskumar] in [#563]
- CLI: Windows에서 execvpe를 사용하던 것을 되돌렸습니다. by [@wrongontheinternet] in [#566]

## [1.1.0] - 2025-03-25

### 추가

- Python 3.13 지원을 추가했습니다.
- `dotenv run`을 개선하여, 더 나은 리소스 관리와 시그널 처리를 위해 `execvpe`로 전환했습니다. ([#523]) by [@eekstunt]

### 수정

- 디버거나 pdb에서 실행할 때 `find_dotenv`와 `load_dotenv`가 이제 현재 디렉터리에서 올바르게 찾습니다. ([#553] by [@randomseed42])

### 기타

- Python 3.8 지원을 중단했습니다.

## [1.0.1] - 2024-01-23

### 수정

- zip 파일에서 임포트된 코드를 문제없이 처리합니다. ([#456] by [@samwyma])
- `load_dotenv`를 사용하는 모듈이 별도의 스레드에서 시작되었을 때 다시 로드될 수 있도록 했습니다. ([#497] by [@freddyaboulton])
- 삭제 후 파일이 닫히지 않는 문제를 수정하고, rewrite 함수에서 오류를 처리합니다. ([#469] by [@Qwerty-133])

### 기타

- 테스트에서 pathlib.Path를 사용합니다. ([#466] by [@eumiro])
- changelog.md의 릴리스 날짜에 있는 연도를 수정했습니다. ([#454] by [@jankislinger])
- README 링크에 https를 사용합니다. ([#474] by [@Nicals])

## [1.0.0] - 2023-02-24

### 수정

- Python 3.7 지원을 중단하고 Python 3.12-dev를 추가했습니다. (#449 by [@theskumar])
- 현재 작업 디렉터리(cwd)가 존재하지 않는 상황을 처리합니다. (#446 by [@jctanner])

## [0.21.1] - 2023-01-21

### 추가

- CI에서 베타가 아닌 Python 3.11을 사용합니다. (#438 by [@bbc2])
- variables 코드를 현대화했습니다. (#434 by [@Nougat-Waffle])
- main.py와 parser.py 코드를 현대화했습니다. (#435 by [@Nougat-Waffle])
- cli.py와 **init**.py를 더 간결하게 개선했습니다. (#439 by [@Nougat-Waffle])
- env 파일을 열 수 없을 때 `get`과 `list` 명령의 오류 메시지를 개선했습니다. (#441 by [@bbc2])
- 라이선스를 BSD OSI 템플릿에 맞게 업데이트했습니다. (#433 by [@lsmith77])

### 수정

- "dest" 변수가 정의되지 않았을 때 발생하는 범위 벗어남 오류를 수정했습니다. (#413 by [@theGOTOguy])
- 사용 중단된 `magic`에 대한 IPython 테스트 경고를 수정했습니다. (#440 by [@bbc2])
- dotenv_path 변수의 타입 힌트를 수정하고 StrPath 별칭을 추가했습니다. (#432 by [@eaf])

## [0.21.0] - 2022-09-03

### 추가

- CLI: 'python -m'을 통한 호출 지원을 추가했습니다. (#395 by [@theskumar])
- `load_dotenv` 함수가 이제 `False`를 반환합니다. (#388 by [@larsks])
- CLI: list 명령에 --format= 옵션을 추가했습니다. (#407 by [@sammck])

### 수정

- Python 3.5와 3.6 지원을 중단하고 GA를 업그레이드했습니다. (#393 by [@eggplants])
- `io.open` 대신 `open`을 사용합니다. (#389 by [@rabinadk1])
- 값이 없는 변수에 대한 문서를 개선했습니다. (#390 by [@bbc2])
- 관련 프로젝트에 `parse_it`을 추가했습니다. (#410 by [@naorlivne])
- README.md를 업데이트했습니다. (#415 by [@harveer07])
- MkDocs를 직접 사용하여 문서를 개선했습니다. (#398 by [@bbc2])

## [0.20.0] - 2022-03-24

### 추가

- `get_key`, `set_key`, `unset_key`에 `encoding`(`Optional[str]`) 매개변수를 추가했습니다.
  (#379 by [@bbc2])

### 수정

- `setuptools.setup`의 `entry_points` 매개변수를 지정할 때 딕셔너리를 사용합니다. (#376 by
  [@mgorny])
- 유니버설 휠을 빌드하지 않습니다. (#387 by [@bbc2])

## [0.19.2] - 2021-11-11

### 수정

- `set_key`에서 필요한 경우 새 항목 앞에 누락된 줄바꿈 문자를 추가합니다. (#361 by
  [@bbc2])

## [0.19.1] - 2021-08-09

### 추가

- Python 3.10 지원을 추가했습니다. (#359 by [@theskumar])

## [0.19.0] - 2021-07-24

### 변경

- Python 3.5 이상 버전이 필요합니다. Python 2와 3.4는 더 이상 지원하지 않습니다. (#341
  by [@bbc2])

### 추가

- `set_key`와 `unset_key`의 `dotenv_path` 인수 타입이 이제 `os.PathLike`만이 아니라
  `Union[str, os.PathLike]`입니다. (#347 by [@bbc2])
- `load_dotenv`와 `dotenv_values`의 `stream` 인수가 이제 텍스트 스트림(`IO[str]`)일 수
  있으며, 여기에는 `io.StringIO("foo")`와 `open("file.env", "r")` 같은 값이
  포함됩니다. (#348 by [@bbc2])

## [0.18.0] - 2021-06-20

### 변경

- `set_key`에서 `quote_mode`가 `always`, `auto`, `never` 중 하나가 아니면
  `ValueError`가 발생합니다. (#330 by [@bbc2])
- `set_key` 또는 `dotenv set <key> <value>`로 .env 파일에 값을 쓸 때 다음과 같이 동작합니다. (#330
  by [@bbc2])
  - 큰따옴표 대신 작은따옴표를 사용합니다.
  - 값을 둘러싼 따옴표를 제거하지 않습니다.
  - `auto` 모드에서는 값이 영숫자로만 이루어져 있으면(`string.isalnum`으로 판별)
    따옴표를 추가하지 않습니다.

## [0.17.1] - 2021-04-29

### 수정

- `PYTHONPATH`에 의존하는 빌드 환경의 테스트를 수정했습니다. (#318 by [@befeleme])

## [0.17.0] - 2021-04-02

### 변경

- `dotenv get <key>`가 `key=value`가 아니라 값만 표시하도록 했습니다. (#313 by [@bbc2])

### 추가

- `dotenv run`에 `--override`/`--no-override` 옵션을 추가했습니다. (#312 by [@zueve] and [@bbc2])

## [0.16.0] - 2021-03-27

### 변경

- `load_dotenv`와 `dotenv_values`의 `encoding` 매개변수 기본값이 이제
  `None`이 아니라 `"utf-8"`입니다. (#306 by [@bbc2])
- `override=False`일 때 변수 확장의 해석 순서를 수정했습니다. (#287 by [@bbc2])

## [0.15.0] - 2020-10-28

### 추가

- 바인딩 앞에 `export`를 붙이도록 하는 `--export` 옵션을 `set`에 추가했습니다. (#270 by
  [@jadutter])

### 변경

- `.env` 파일을 찾지 못하면 `set` 명령이 현재 디렉터리에 `.env` 파일을 만들도록
  했습니다. (#270 by [@jadutter])

### 수정

- 중복된 키의 확장된 값이 비어 있을 수 있는 문제를 수정했습니다. (#260 by [@bbc2])
- Python 3.5.0과 3.5.1에서 발생하는 임포트 오류를 수정했습니다. (#267 by [@gongqingkui])
- 연속된 공백이나 탭 문자가 여러 개 포함된 따옴표 없는 값의 구문 분석을 수정했습니다.
  (#277 by [@bbc2], review by [@x-yuri])

## [0.14.0] - 2020-07-03

### 변경

- 변수 확장에서 환경보다 파일의 정의를 우선합니다. (#256 by
  [@elbehery95])

### 수정

- 파일을 찾을 수 없을 때의 오류 메시지를 개선했습니다. (#245 by [@snobu])
- 패키지 메타데이터에 HTTPS URL을 사용합니다. (#251 by [@ekohl])

## [0.13.0] - 2020-04-16

### 추가

- 변수 확장에서 Bash와 비슷한 기본값 지원을 추가했습니다. (#248 by [@bbc2])

## [0.12.0] - 2020-02-28

### 변경

- PyInstaller로 번들링된 경우 현재 작업 디렉터리를 사용하여 `.env`를 찾습니다. (#213 by
  [@gergelyk])

### 수정

- `set_key`가 쓰는 따옴표로 묶인 값의 이스케이프를 수정했습니다. (#236 by [@bbc2])
- 값이 없는 환경 변수에서 `dotenv run`이 비정상 종료되는 문제를 수정했습니다. (#237 by [@yannham])
- 마지막 줄이 비어 있을 때의 경고를 제거했습니다. (#238 by [@bbc2])

## [0.11.0] - 2020-02-07

### 추가

- 보간을 비활성화할 수 있도록 `load_dotenv`와 `dotenv_values`에 `interpolate` 인수를 추가했습니다.
  (#232 by [@ulyssessouza])

### 변경

- warnings 대신 logging을 사용합니다. (#231 by [@bbc2])

### 수정

- UTF-8이 아닌 환경에서의 설치를 수정했습니다. (#225 by [@altendky])
- PyPI 분류자를 수정했습니다. (#228 by [@bbc2])

## [0.10.5] - 2020-01-19

### 수정

- 형식이 잘못된 줄과 값이 없는 줄의 처리를 다음과 같이 수정했습니다. (#222 by [@bbc2])
  - 키에 값이 없을 때 경고를 출력하지 않습니다.
  - 형식이 잘못된 줄(예: "A: B", "a='b',c")을 더 많이 거부합니다.
- 주석만 있는 줄의 처리를 수정했습니다. (#224 by [@bbc2])

## [0.10.4] - 2020-01-17

### 추가

- typing을 선택 사항으로 만들었습니다. (#179 by [@techalchemy])
- 형식이 잘못된 줄에 대해 경고를 출력합니다. (#211 by [@bbc2])
- 값이 없는 키를 지원합니다. (#220 by [@ulyssessouza])

## 0.10.3

- 대화형 모드 감지를 개선했습니다. ([@andrewsmith])([#183])
- 구문 분석의 불일치를 수정하기 위해 파서를 리팩터링했습니다. ([@bbc2])([#170])
  - 큰따옴표로 묶인 문자열에서만 이스케이프를 제어 문자로 해석합니다.
  - 앞에 공백이 있을 때만 `#`을 주석의 시작으로 해석합니다.

## 0.10.2

- 타입 힌트를 추가하고 사용자에게 공개했습니다. ([@qnighy])([#172])
- `load_dotenv`와 `dotenv_values`가 이제 `encoding` 매개변수를 받으며, 기본값은 `None`입니다.
  ([@theskumar])([@earlbread])([#161])
- Python 2의 `str`/`unicode` 불일치를 수정했습니다. 이제 값은 항상 `str`입니다. ([@bbc2])([#121])
- 0.10.0에서 생긴 Python 2의 유니코드 오류를 수정했습니다. ([@bbc2])([#176])

## 0.10.1

- 값이 없는 변수의 구문 분석을 수정했습니다. ([@asyncee])([@bbc2])([#158])

## 0.10.0

- 따옴표 없는 값에서 UTF-8 지원을 추가했습니다. ([@bbc2])([#148])
- 줄 끝 주석 지원을 추가했습니다. ([@bbc2])([#148])
- 값에서 백슬래시 지원을 추가했습니다. ([@bbc2])([#148])
- 값에서 줄바꿈 지원을 추가했습니다. ([@bbc2])([#148])
- Windows의 Python2에서 환경 변수를 강제로 str로 변환합니다. ([@greyli])
- Python 3.3 지원을 중단했습니다. ([@greyli])
- stderr/-out/-in 리디렉션을 수정했습니다. ([@venthur])

## 0.9.0

- cli에 `--version` 매개변수를 추가했습니다. ([@venthur])
- 현재 디렉터리에서 불러올 수 있도록 했습니다. ([@cjauvin])
- .env를 적용하여 임의의 셸 스크립트를 호출하는 'dotenv run' 명령을 추가했습니다. ([@venthur])

## 0.8.1

- 문서에 대한 테스트를 추가했습니다. ([@Flimm])
- 'cli' 지원을 선택 사항으로 만들었습니다. `pip install python-dotenv[cli]`를 사용하세요. ([@theskumar])

## 0.8.0

- `set_key`와 `unset_key`가 파일을 구문 분석하여 다시 쓰는 대신 영향을 받는
  파일만 수정합니다. 이에 따라 주석과 파일의 다른 내용이
  그대로 유지됩니다.
- 줄에서 `export` 접두사 지원을 추가했습니다.
- 내부 리팩터링을 했습니다. ([@theskumar])
- `load_dotenv`와 `dotenv_values`가 `StringIO())`와 함께 작동하도록 했습니다. ([@alanjds])([@theskumar])([#78])

## 0.7.1

- iPython에 대한 필수 의존성을 제거했습니다. ([@theskumar])

## 0.7.0

- .env를 통해 시스템 환경 변수를 재정의하는 기능을 추가했습니다.
  ([@milonimrod](https://github.com/milonimrod))
  ([\#63](https://github.com/theskumar/python-dotenv/issues/63))
- ".env not found" 경고를 기본적으로 비활성화했습니다.
  ([@maxkoryukov](https://github.com/maxkoryukov))
  ([\#57](https://github.com/theskumar/python-dotenv/issues/57))

## 0.6.5

- 특수 문자 `\` 지원을 추가했습니다.
  ([@pjona](https://github.com/pjona))
  ([\#60](https://github.com/theskumar/python-dotenv/issues/60))

## 0.6.4

- 작은따옴표 관련 문제를 수정했습니다. ([@Flimm])
  ([\#52](https://github.com/theskumar/python-dotenv/issues/52))

## 0.6.3

- setup.py에서 유니코드 예외를 처리합니다.
  ([\#46](https://github.com/theskumar/python-dotenv/issues/46))

## 0.6.2

- dotenv list 명령을 수정했습니다. ([@ticosax](https://github.com/ticosax))
- iPython 지원을 추가했습니다.
  ([@tillahoffmann](https://github.com/tillahoffmann))

## 0.6.0

- Python 2.6 지원을 중단했습니다.
- 따옴표로 묶인 값에서 이스케이프된 문자와 줄바꿈을 처리합니다. (감사합니다,
  [@iameugenejo](https://github.com/iameugenejo))
- 따옴표 없는 키/값 주위의 공백을 모두 제거합니다. (감사합니다,
  [@paulochf](https://github.com/paulochf))
- POSIX 변수 확장을 추가했습니다. (감사합니다,
  [@hugochinchilla](https://github.com/hugochinchilla))

## 0.5.1

- `find_dotenv`를 수정했습니다. 이제 이 함수를 호출한 파일의 위치부터
  검색을 시작합니다.

## 0.5.0

- `.env` 파일을 찾는 `find_dotenv` 메서드를 추가했습니다.
  (감사합니다, [@isms](https://github.com/isms))

## 0.4.0

- cli: `.env`에서 값을 둘러싼 따옴표의 동작을 제어하는 `-q/--quote` 옵션을
  추가했습니다. (감사합니다,
  [@hugochinchilla](https://github.com/hugochinchilla))
- 테스트 커버리지를 개선했습니다.

<!-- PR LINKS -->

[#78]: https://github.com/theskumar/python-dotenv/issues/78
[#121]: https://github.com/theskumar/python-dotenv/issues/121
[#148]: https://github.com/theskumar/python-dotenv/issues/148
[#158]: https://github.com/theskumar/python-dotenv/issues/158
[#170]: https://github.com/theskumar/python-dotenv/issues/170
[#172]: https://github.com/theskumar/python-dotenv/issues/172
[#176]: https://github.com/theskumar/python-dotenv/issues/176
[#183]: https://github.com/theskumar/python-dotenv/issues/183
[#359]: https://github.com/theskumar/python-dotenv/issues/359
[#469]: https://github.com/theskumar/python-dotenv/issues/469
[#456]: https://github.com/theskumar/python-dotenv/issues/456
[#466]: https://github.com/theskumar/python-dotenv/issues/466
[#454]: https://github.com/theskumar/python-dotenv/issues/454
[#474]: https://github.com/theskumar/python-dotenv/issues/474
[#523]: https://github.com/theskumar/python-dotenv/issues/523
[#553]: https://github.com/theskumar/python-dotenv/issues/553
[#569]: https://github.com/theskumar/python-dotenv/issues/569
[#583]: https://github.com/theskumar/python-dotenv/issues/583
[#586]: https://github.com/theskumar/python-dotenv/issues/586
[#590]: https://github.com/theskumar/python-dotenv/issues/590
[#607]: https://github.com/theskumar/python-dotenv/issues/607
[#588]: https://github.com/theskumar/python-dotenv/issues/588
[#579]: https://github.com/theskumar/python-dotenv/pull/579
[#566]: https://github.com/theskumar/python-dotenv/pull/566
[#563]: https://github.com/theskumar/python-dotenv/pull/563
[#497]: https://github.com/theskumar/python-dotenv/pull/497
[#161]: https://github.com/theskumar/python-dotenv/issues/161
[#606]: https://github.com/theskumar/python-dotenv/pull/606
[#638]: https://github.com/theskumar/python-dotenv/pull/638
[#640]: https://github.com/theskumar/python-dotenv/pull/640
[#663]: https://github.com/theskumar/python-dotenv/pull/663
[#680]: https://github.com/theskumar/python-dotenv/pull/680
[#698]: https://github.com/theskumar/python-dotenv/pull/698
[#700]: https://github.com/theskumar/python-dotenv/pull/700
[790c5c0]: https://github.com/theskumar/python-dotenv/commit/790c5c02991100aa1bf41ee5330aca75edc51311

<!-- contributors -->

[@23f3001135]: https://github.com/23f3001135
[@EpicWink]: https://github.com/EpicWink
[@Flimm]: https://github.com/Flimm
[@Nicals]: https://github.com/Nicals
[@Nougat-Waffle]: https://github.com/Nougat-Waffle
[@Qwerty-133]: https://github.com/Qwerty-133
[@ReinerBRO]: https://github.com/ReinerBRO
[@ROTl24]: https://github.com/ROTl24
[@alanjds]: https://github.com/alanjds
[@altendky]: https://github.com/altendky
[@andrewsmith]: https://github.com/andrewsmith
[@asyncee]: https://github.com/asyncee
[@bbc2]: https://github.com/bbc2
[@befeleme]: https://github.com/befeleme
[@cjauvin]: https://github.com/cjauvin
[@dchaudhari7177]: https://github.com/dchaudhari7177
[@eaf]: https://github.com/eaf
[@earlbread]: https://github.com/earlbread
[@eekstunt]: https://github.com/eekstunt
[@eggplants]: https://github.com/eggplants
[@ekohl]: https://github.com/ekohl
[@elbehery95]: https://github.com/elbehery95
[@eumiro]: https://github.com/eumiro
[@freddyaboulton]: https://github.com/freddyaboulton
[@gergelyk]: https://github.com/gergelyk
[@gongqingkui]: https://github.com/gongqingkui
[@greyli]: https://github.com/greyli
[@h1whelan]: https://github.com/h1whelan
[@harveer07]: https://github.com/harveer07
[@jadutter]: https://github.com/jadutter
[@jankislinger]: https://github.com/jankislinger
[@jctanner]: https://github.com/jctanner
[@larsks]: https://github.com/larsks
[@lsmith77]: https://github.com/lsmith77
[@matthewfranglen]: https://github.com/matthewfranglen
[@mgorny]: https://github.com/mgorny
[@naorlivne]: https://github.com/naorlivne
[@Noethix55555]: https://github.com/Noethix55555
[@qnighy]: https://github.com/qnighy
[@rabinadk1]: https://github.com/rabinadk1
[@randomseed42]: https://github.com/randomseed42
[@sammck]: https://github.com/sammck
[@samwyma]: https://github.com/samwyma
[@ShamikOfficial]: https://github.com/ShamikOfficial
[@sidharth-sudhir]: https://github.com/sidharth-sudhir
[@snobu]: https://github.com/snobu
[@techalchemy]: https://github.com/techalchemy
[@theGOTOguy]: https://github.com/theGOTOguy
[@theskumar]: https://github.com/theskumar
[@ulyssessouza]: https://github.com/ulyssessouza
[@venthur]: https://github.com/venthur
[@wrongontheinternet]: https://github.com/wrongontheinternet
[@x-yuri]: https://github.com/x-yuri
[@yannham]: https://github.com/yannham
[@zueve]: https://github.com/zueve
[@JYOuyang]: https://github.com/JYOuyang
[@burnout-projects]: https://github.com/burnout-projects
[@cpackham-atlnz]: https://github.com/cpackham-atlnz
[Unreleased]: https://github.com/theskumar/python-dotenv/compare/v1.2.4...HEAD
[1.2.4]: https://github.com/theskumar/python-dotenv/compare/v1.2.3...v1.2.4
[1.2.3]: https://github.com/theskumar/python-dotenv/compare/v1.2.2...v1.2.3
[1.2.2]: https://github.com/theskumar/python-dotenv/compare/v1.2.1...v1.2.2
[1.2.1]: https://github.com/theskumar/python-dotenv/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/theskumar/python-dotenv/compare/v1.1.1...v1.2.0
[1.1.1]: https://github.com/theskumar/python-dotenv/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/theskumar/python-dotenv/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/theskumar/python-dotenv/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/theskumar/python-dotenv/compare/v0.21.0...v1.0.0
[0.21.1]: https://github.com/theskumar/python-dotenv/compare/v0.21.0...v0.21.1
[0.21.0]: https://github.com/theskumar/python-dotenv/compare/v0.20.0...v0.21.0
[0.20.0]: https://github.com/theskumar/python-dotenv/compare/v0.19.2...v0.20.0
[0.19.2]: https://github.com/theskumar/python-dotenv/compare/v0.19.1...v0.19.2
[0.19.1]: https://github.com/theskumar/python-dotenv/compare/v0.19.0...v0.19.1
[0.19.0]: https://github.com/theskumar/python-dotenv/compare/v0.18.0...v0.19.0
[0.18.0]: https://github.com/theskumar/python-dotenv/compare/v0.17.1...v0.18.0
[0.17.1]: https://github.com/theskumar/python-dotenv/compare/v0.17.0...v0.17.1
[0.17.0]: https://github.com/theskumar/python-dotenv/compare/v0.16.0...v0.17.0
[0.16.0]: https://github.com/theskumar/python-dotenv/compare/v0.15.0...v0.16.0
[0.15.0]: https://github.com/theskumar/python-dotenv/compare/v0.14.0...v0.15.0
[0.14.0]: https://github.com/theskumar/python-dotenv/compare/v0.13.0...v0.14.0
[0.13.0]: https://github.com/theskumar/python-dotenv/compare/v0.12.0...v0.13.0
[0.12.0]: https://github.com/theskumar/python-dotenv/compare/v0.11.0...v0.12.0
[0.11.0]: https://github.com/theskumar/python-dotenv/compare/v0.10.5...v0.11.0
[0.10.5]: https://github.com/theskumar/python-dotenv/compare/v0.10.4...v0.10.5
[0.10.4]: https://github.com/theskumar/python-dotenv/compare/v0.10.3...v0.10.4
