with open('web/src/components/buyer/BuyerDashboard.tsx', 'r') as f:
    content = f.read()

# I need to add `</>\n      )}\n` before `          {activeFeed.map((post, index) => (`
target = "          {activeFeed.map((post, index) => ("
replacement = "        </>\n      )}\n\n" + target

content = content.replace(target, replacement)

with open('web/src/components/buyer/BuyerDashboard.tsx', 'w') as f:
    f.write(content)
