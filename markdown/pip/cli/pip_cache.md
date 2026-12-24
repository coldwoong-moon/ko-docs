<!-- 원문: https://pip.pypa.io/en/stable/cli/pip_cache.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# pip cache

## 사용법

Unix/macOSWindows

```python
python -m pip cache dir
python -m pip cache info
python -m pip cache list [<pattern>] [--format=[human, abspath]]
python -m pip cache remove <pattern>
python -m pip cache purge
```

```python
py -m pip cache dir
py -m pip cache info
py -m pip cache list [<pattern>] [--format=[human, abspath]]
py -m pip cache remove <pattern>
py -m pip cache purge
```

## 설명

pip의 휠 캐시를 검사하고 관리합니다.

하위 명령:

- dir: 캐시 디렉터리를 표시합니다.
- info: 캐시에 대한 정보를 표시합니다.
- list: 캐시에 저장된 패키지의 파일 이름을 나열합니다.
- remove: 캐시에서 하나 이상의 패키지를 제거합니다.
- purge: 캐시에서 모든 항목을 제거합니다.

`<pattern>`은 glob 표현식이나 패키지 이름일 수 있습니다.

## 옵션

**--format <list_format>**
  출력 형식을 human(기본값) 또는 abspath 중에서 선택합니다

  (환경 변수: `PIP_FORMAT`)
