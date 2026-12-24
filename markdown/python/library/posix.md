<!-- 원문: https://docs.python.org/3.15/library/posix.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `posix` — 가장 일반적인 POSIX 시스템 호출

---

이 모듈은 C 표준과 POSIX 표준(얇게 위장한 유닉스 인터페이스)에 의해 표준화된 운영 체제 기능에 대한 액세스를 제공합니다.

[가용성](intro.md#availability): Unix.

**이 모듈을 직접 임포트하지 마세요.** 대신, 이 인터페이스의 *이식성 있는* 버전을 제공하는 모듈 [`os`](os.md#module-os "os: Miscellaneous operating system interfaces.")를 임포트하세요. 유닉스에서, `os` 모듈은 `posix` 인터페이스의 상위 집합을 제공합니다. 유닉스가 아닌 운영 체제에서는 `posix` 모듈을 사용할 수 없지만, `os` 인터페이스를 통해 항상 일부를 사용할 수 있습니다. 일단 `os`를 임포트하면, `posix` 대신 이것을 사용하는 데 따르는 성능 저하는 *없습니다*. 또한, `os`는 `os.environ`의 항목이 변경될 때 [`putenv()`](os.md#os.putenv "os.putenv")를 자동으로 호출하는 것과 같은 몇 가지 추가 기능을 제공합니다.

에러는 예외로 보고됩니다; 보통 예외는 형 에러로 인한 것입니다만, 시스템 호출 때문에 보고되는 에러는 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킵니다.

## 대용량 파일 지원

여러 운영 체제(AIX 와 Solaris 포함)는 int와 long이 32비트 값인 C 프로그래밍 모델로 인한 2 GiB보다 큰 파일에 대한 지원을 제공합니다. 이것은 일반적으로 관련 크기 및 오프셋 형을 64비트 값으로 정의하여 수행됩니다. 이러한 파일을 때로 *대용량 파일 (large files)*이라고 합니다.

`off_t`의 크기가 long보다 크고 long long이 적어도 `off_t`만큼 크면 파이썬에서 대용량 파일 지원이 활성화됩니다. 이 모드를 활성화하려면 특정 컴파일러 플래그로 파이썬을 구성하고 컴파일해야 할 수도 있습니다. 예를 들어, Solaris 2.6과 2.7에서는 다음과 같은 작업이 필요합니다:

```python
CFLAGS="`getconf LFS_CFLAGS`" OPT="-g -O2 $CFLAGS" \
        ./configure
```

대용량 파일을 사용할 수 있는 리눅스 시스템에서, 이렇게 할 수 있습니다:

```python
CFLAGS='-D_LARGEFILE64_SOURCE -D_FILE_OFFSET_BITS=64' OPT="-g -O2 $CFLAGS" \
        ./configure
```

## 주목할만한 모듈 내용

[`os`](os.md#module-os "os: Miscellaneous operating system interfaces.") 모듈 설명서에 기술된 많은 함수 외에도, `posix`는 다음 데이터 항목을 정의합니다:

**posix.environ**
  인터프리터가 시작될 때 문자열 환경을 나타내는 딕셔너리. 키와 값은 유닉스에서는 바이트열이고 윈도우에서는 str입니다. 예를 들어, `environ[b'HOME']`(윈도우에서는 `environ['HOME']`)은 홈 디렉터리의 경로명이며, C의 `getenv("HOME")`와 동등합니다.

  이 딕셔너리를 수정해도 [`execv()`](os.md#os.execv "os.execv"), [`popen()`](os.md#os.popen "os.popen") 또는 [`system()`](os.md#os.system "os.system")에 전달되는 문자열 환경에는 영향을 주지 않습니다; 환경을 변경해야 하는 경우 `environ`을 [`execve()`](os.md#os.execve "os.execve")로 전달하거나, `system()` 이나 `popen()`의 명령 문자열에 변수 대입과 export 문장을 추가하십시오.

  버전 3.2에서 변경: 유닉스에서, 키와 값은 바이트열입니다.

  참고

  [`os`](os.md#module-os "os: Miscellaneous operating system interfaces.") 모듈은 수정할 때 환경을 갱신하는 `environ`의 대체 구현을 제공합니다. 또한 [`os.environ`](os.md#os.environ "os.environ")을 갱신하면 이 딕셔너리는 쓸모없게 됨에 유의하세요. `posix` 모듈에 직접 접근하는 것보다 `os` 모듈 버전을 사용할 것을 권장합니다.
