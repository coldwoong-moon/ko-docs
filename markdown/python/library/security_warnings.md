<!-- 원문: https://docs.python.org/3.15/library/security_warnings.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 보안 고려 사항

다음 모듈에는 특정한 보안 고려 사항이 있습니다:

- [`base64`](base64.md#module-base64 "base64: RFC 4648: Base16, Base32, Base64 Data Encodings; Base85 and Ascii85"): [**RFC 4648**](https://datatracker.ietf.org/doc/html/rfc4648.html)의 [base64 보안 고려 사항](base64.md#base64-security)
- [`hashlib`](hashlib.md#module-hashlib "hashlib: Secure hash and message digest algorithms."): [모든 생성자는 안전하지 않다고 알려져 차단된 알고리즘을 비활성화하는 “usedforsecurity” 키워드 전용 인자를 받습니다](hashlib.md#hashlib-usedforsecurity)
- [`http.server`](http.server.md#module-http.server "http.server: HTTP server and request handlers.")는 기본적인 보안 검사만 구현하므로, 프로덕션 용도로 적합하지 않습니다. [보안 고려 사항](http.server.md#http-server-security)을 참조하세요.
- [`logging`](logging.md#module-logging "logging: Flexible event logging system for applications."): [로깅 구성은 eval()을 사용합니다](logging.config.md#logging-eval-security)
- [`multiprocessing`](multiprocessing.md#module-multiprocessing "multiprocessing: Process-based parallelism."): [Connection.recv()는 pickle을 사용합니다](multiprocessing.md#multiprocessing-recv-pickle-security)
- [`pickle`](pickle.md#module-pickle "pickle: Convert Python objects to streams of bytes and back."): [pickle에서 전역 제한하기](pickle.md#pickle-restrict)
- [`random`](random.md#module-random "random: Generate pseudo-random numbers with various common distributions.")은 보안 목적으로 사용해서는 안 됩니다. 대신 [`secrets`](secrets.md#module-secrets "secrets: Generate secure random numbers for managing secrets.")를 사용하세요
- [`shelve`](shelve.md#module-shelve "shelve: Python object persistence."): [shelve는 pickle을 기반으로 하므로 신뢰할 수 없는 소스를 다루기에 적합하지 않습니다](shelve.md#shelve-security)
- [`ssl`](ssl.md#module-ssl "ssl: TLS/SSL wrapper for socket objects"): [SSL/TLS 보안 고려 사항](ssl.md#ssl-security)
- [`subprocess`](subprocess.md#module-subprocess "subprocess: Subprocess management."): [서브 프로세스 보안 고려 사항](subprocess.md#subprocess-security)
- [`tempfile`](tempfile.md#module-tempfile "tempfile: Generate temporary files and directories."): [mktemp는 경쟁 조건에 취약하여 폐지되었습니다](tempfile.md#tempfile-mktemp-deprecated)
- [`xml`](xml.md#module-xml "xml: Package containing XML processing modules"): [XML 보안](xml.md#xml-security)
- [`zipfile`](zipfile.md#module-zipfile "zipfile: Read and write ZIP-format archive files."): [악의적으로 준비된 .zip 파일은 디스크 볼륨을 고갈시킬 수 있습니다](zipfile.md#zipfile-resources-limitations)

[`-I`](../using/cmdline.md#cmdoption-I) 명령 줄 옵션을 사용하여 파이썬을 격리 모드에서 실행할 수 있습니다. 이를 사용할 수 없으면, [`-P`](../using/cmdline.md#cmdoption-P) 옵션이나 [`PYTHONSAFEPATH`](../using/cmdline.md#envvar-PYTHONSAFEPATH) 환경 변수를 사용하여 현재 디렉터리, 스크립트의 디렉터리 또는 빈 문자열과 같은 잠재적으로 안전하지 않은 경로를 [`sys.path`](sys.md#sys.path "sys.path")의 앞에 추가하지 않도록 할 수 있습니다.
