import datetime

# 获取当前时间并格式化为文件名可用的格式
now = datetime.datetime.now()
formatted_time = now.strftime("%Y-%m-%d %H-%M")
print(formatted_time)
