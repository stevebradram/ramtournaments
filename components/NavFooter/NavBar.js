import React, { Component } from 'react';
import styles from './NavBar.module.scss'
import { MdFlight, MdCardTravel, MdFlightTakeoff, MdClose, MdPersonAddAlt } from "react-icons/md";
import { FaSearch, FaHome, FaCarAlt, FaFacebook, FaInstagram, FaTwitterSquare, FaYoutubeSquare, FaBars, FaShareAlt } from "react-icons/fa";
import { IoPersonCircle } from "react-icons/io5";
import { AiFillMessage } from "react-icons/ai";
import { IoMdPersonAdd } from "react-icons/io";
import { BiMessageRoundedDots } from "react-icons/bi";
import { BsPersonFillAdd } from "react-icons/bs";
import Router, { withRouter } from 'next/router';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import localStorage from 'local-storage'
import { FaRegMessage } from "react-icons/fa6";
import dynamic from 'next/dynamic';
import LogIn from '../LogInReg/LogIn'
import Chats from '../Home/Chats'
//import Messages from '../Home/Messages'

import Friends from '../Home/Friends'
import AddFriends from '../Home/AddFriends'
import Link from 'next/link';
import ProgressBar from '../Helper/ProgressBar'
import firebase from '../FirebaseClient'
import CreateLeagueModal from './CreateLeagueModal'
import Countdown from 'react-countdown';
import { TypeAnimation } from 'react-type-animation';
const Messages = dynamic(() => import('../Home/Messages'), {
  ssr: false,
  loading: () => <p>Loading Chat...</p> // Optional loading state
});
const AdminMessages = dynamic(() => import('../Home/AdminMessages'), {
  ssr: false,
  loading: () => <p>Loading Chat...</p> // Optional loading state
});
class NavBar extends Component {
  constructor(props) {
    super(props)
    this.allNotsRef=null
    this.state = {
      queryName: '',
      openAccDiv: false,
      openLogInModal: false,
      isLogged: false,
      progress: false,
      count: 0,
      createLeagueModal: false,
      showEventCreator: true,
      theCount: 0,
      isAdmin: false,myUserId:'',
      myFlocks: [], showFlockLinks: false, copiedFlock: '',
      countdownStart: 1741960288732,
      countdownStop: 1742487300000,
      theNotification: '',
      showChats: false,
      showMessages: false,
      showAdminMessages: false,
      showFriends: false, showMessageNot: false, showFriendsNot: false,
      theData: '', from: '', count2: 0, showAddFriends: false
    }
  }
  onScroll = () => {
    const isTop = window.scrollY > 50;
    const nav = document.getElementById(styles.navDiv);
    if (isTop) {
      nav.classList.add(styles.shopScrolled);
    } else {
      nav.classList.remove(styles.shopScrolled);
    }
  }
  componentDidMount() {
    window.addEventListener("scroll", this.onScroll, false);
    this.checkAuth()
    //console.log('the time 001', new Date().getTime())
    //console.log('the time 0025999', new Date('2025-01-26T20:00:00Z').getTime())

    var linkInfo = window.location.href?.split("/");
    linkInfo = linkInfo.pop()
    if (linkInfo.length > 15) { this.setState({ showEventCreator: false }) }
    //console.log('linkInfo naaav', linkInfo)
    this.getData()
  }

  getData = () => {
    var messageRef = firebase.database().ref('/notifications/message/')
    messageRef.once('value', dataSnapshot => {
      this.setState({ theNotification: dataSnapshot.val() })
      //console.log('theNotification', dataSnapshot.val())

    })
  }
  componentWillUnmount() {
    window.removeEventListener("scroll", this.onScroll, false);
    if (this.state.myUserId) {
      if (this.allNotsRef) {
      this.allNotsRef.off();
    }
  }}
  getUserInfo = (id) => {
    var userInfoDb = firebase.database().ref('/users/' + id)
    userInfoDb.once('value', dataSnapshot => {
      var theUserInfo = dataSnapshot.val()
      var flockName = theUserInfo.flockName
      var profilePhoto = theUserInfo.profilePhoto
      if (!flockName) { localStorage.set('ramDetails', 'false') }
      else { localStorage.set('ramDetails', 'true') }
      if (profilePhoto) { localStorage.set('profilePhoto', profilePhoto) }
      else { localStorage.set('profilePhoto', 'false') }
      //console.log('flockName', flockName)
      var teamName = theUserInfo.teamName
      var fullName = theUserInfo.name
      var userDetails = flockName + '::::' + teamName + '::::' + fullName
      localStorage.set('userDetails', userDetails);
      //console.log('dataSnapshot', theUserInfo)
    })
  }
  checkAuth = () => {
    var isLogged = localStorage.get('loggedIn');
    if (isLogged === 'true') { this.setState({ isLogged: true, openLogInModal: false }) }

    firebase.auth().onAuthStateChanged((user) => {
      if (user) {
        var userId = user.uid
        var emailVerified = user.emailVerified
        this.getUserInfo(userId)
        //console.log('the user info', user)
        this.setState({ isAdmin: true,myUserId:userId})
        this.getMyFlocks(userId)
        if (user.uid === 'iHA7kUpK4EdZ7iIUUV0N7yvDM5G3' || user.uid === 'zZTNto5p3XVSLYeovAwWXHjvkN43' || user.uid === 'vKBbDsyLvqZQR1UR39XIJQPwwgq1' || user.uid === 'qXeqfrI5VNV7bPMkrzl0QsySmoi2') {
          this.setState({ isAdmin: true })
        }
        this.setState({ isLogged: true, openLogInModal: false })
        localStorage.set('loggedIn', 'true');
        localStorage.set('userId', userId);
        if (emailVerified === true) { localStorage.set('emailVerified', 'true'); }
        else { localStorage.set('emailVerified', 'false'); }
        var userRef = firebase.database().ref('/users/' + userId + '/userData/lastSeen')
        userRef.set(new Date().getTime())
        var chatNotRef = firebase.database().ref('/messaging/notifications/' + userId + '/messages/')
        var friendsNotRef = firebase.database().ref('/messaging/notifications/' + userId + '/friends/')
        this.allNotsRef = firebase.database().ref('/messaging/notifications/' + userId + '/allNots/')
        chatNotRef.once('value', dataSnapshot => { if (dataSnapshot.exists()) { this.setState({ showMessageNot: true }) } })
        friendsNotRef.once('value', dataSnapshot => { if (dataSnapshot.exists()){this.setState({showFriendsNot: true })}})
        this.allNotsRef.on('value',dataSnapshot=>{this.checkNotifications()})
        } else {
        this.setState({ isLogged: false })
        localStorage.set('loggedIn', 'false');
      }
    })
  }
  getMyFlocks = (userId) => {
    if (!userId) { return }
    var myFlocksRef = firebase.database().ref('/users/' + userId + '/flockData/flockNames/')
    myFlocksRef.once('value', dataSnapshot => {
      if (!dataSnapshot.exists()) { this.setState({ myFlocks: [] }); return }
      var theFlocks = []
      dataSnapshot.forEach(data => {
        var theData = data.val() || {}
        if (theData.link && theData.name) {
          theFlocks.push({ eventId: data.key, name: String(theData.name).split('|').join(' ').trim(), link: theData.link, title: data.key })
        }
      })
      if (theFlocks.length === 0) { this.setState({ myFlocks: [] }); return }
      var done = 0
      var theNow = new Date().getTime()
      theFlocks.forEach(item => {
        firebase.database().ref('/theEvents/eventsIds/' + item.eventId).once('value', snap => {
          var theEvent = snap.val() || {}
          if (theEvent.title) { item.title = theEvent.title }
          item.endTime = theEvent.endTime
          done = done + 1
          if (done === theFlocks.length) {
            var liveFlocks = theFlocks.filter(one => !one.endTime || one.endTime > theNow)
            liveFlocks.sort((a, b) => (a.endTime || 0) - (b.endTime || 0))
            this.setState({ myFlocks: liveFlocks })
          }
        })
      })
    })
  }
  copyFlockLink = (item) => {
    try {
      navigator.clipboard.writeText(item.link)
      this.setState({ copiedFlock: item.eventId })
      setTimeout(() => { this.setState({ copiedFlock: '' }) }, 2000)
    } catch (error) {
      toast.info('Select the link above and copy it')
    }
  }
  checkNotifications = () => {
    var chatNotRef = firebase.database().ref('/messaging/notifications/' + this.state.myUserId + '/messages/')
    var friendsNotRef = firebase.database().ref('/messaging/notifications/' + this.state.myUserId + '/friends/')
    chatNotRef.once('value', dataSnapshot =>{if (dataSnapshot.exists()){this.setState({ showMessageNot: true})}else{this.setState({showMessageNot:false})}})
    friendsNotRef.once('value', dataSnapshot =>{if(dataSnapshot.exists()){this.setState({showFriendsNot:true})}else{this.setState({showFriendsNot:false})}})

  }
  signOut = async () => {
    this.setState({ progress: true })
    firebase.auth().signOut().then(() => {
      //console.log('Signed Out');
      localStorage.set('loggedIn', 'false');
      this.setState({ progress: false })
      Router.push('/')
    }, function (error) {
      this.setState({ progress: false })
      //console.error('Sign Out Error', error);
    });
  }
  searchChange = (event) => {
    this.setState({
      queryName: event.target.value
    })
  }
  openTheAcDiv = async () => {
    await this.setState({
      openAccDiv: true
    })
  }
  closeTheAcDiv = async () => {
    await this.setState({
      openAccDiv: false
    })
  }
  stopShift = (event) => {
    //event.stopPropagation();
    // event.preventDefault()
  }
  scrollToDiv = async (id) => {
    //this.props.goToDiv(id)
    Router.push(id)
  }
  scrollToDiv2 = async (id) => {
    this.setState({ openAccDiv: false })
    Router.push(id)

  }
  goToDonShop = async (id) => {
    this.setState({ openAccDiv: false })
    Router.push(id)

  }
  notify = (message) => {
    toast.warn(message, {
      position: "top-right",
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
    });
  };
  /* handleChildClick = () => {
    this.setState({openLogInModal:false})
    //console.log('openLogInModal')
  };*/
  handleChildClick = (title) => {
    //console.log('aziiiza')
    this.setState({ count: this.state.count + 1 });
    if (title === 'closeLogInModal') {
      this.setState({ openLogInModal: false })
    }
    if (title === 'closeLeagueModal') {
      this.setState({ createLeagueModal: false })
    }

  };
  handleChatsClick = (from, text, theData) => {
    this.setState({ showAdminMessages: false, showMessages: false, showChats: false, showFriends: false })
    //console.log('theMeso', from, text)
    // return
    this.setState({ from })
    this.setState({ theCount: this.state.theCount + 1 });
    if (from === 'fromChats') {
      if (text === 'close') { this.setState({ showMessages: false, showChats: false }); }
      else if (text === 'openFriends') { this.setState({ showMessages: false, showChats: false, showFriends: true }); }
      else { this.setState({ showMessages: true, showChats: false, theData }); }
    }
    if (from === 'fromChatsToAdmin') {
      // openAdminMessages
      if (text === 'close') { this.setState({ showAdminMessages: false, showChats: false }); }
      else {
        //console.log('goiing to admiiiiiiiiiiiiiiin')
        this.setState({ showAdminMessages: true, showChats: false, theData });
      }
    }
    if (from === 'fromFriends') {
      if (text === 'close') { this.setState({ showMessages: false, showChats: true, showFriends: false }); }
      else { this.setState({ showMessages: true, showChats: false, showFriends: false, theData }); }
    }
    if (from === 'fromMessages') {
      this.setState({ showMessages: false, showChats: true });
    }
    if (from === 'fromAddFriends') {
      if (text === 'close') {this.setState({ showMessages: false, showChats: false, showFriends: false, showAddFriends: false })}
      else{
        console.log('theData 545',theData)
        this.setState({ showMessages:true, showChats: false, showFriends: false, showAddFriends: false,theData})} 
    }
  }
  theTypeAnimation = (text1, text2) => {
    return (
      <TypeAnimation
        sequence={[
          text1,
          2000,
          text2,
          2000
        ]}
        wrapper="span"
        speed={50}
        className={styles.picksP}
        repeat={Infinity}
      />
    )
  }
  render() {
    var theNotification = this.state.theNotification
    return (
      <>
        <div className={styles.navDiv} id={styles.navDiv}>
          <div className={styles.navDiv0}>
            <div className={styles.navDiv2}>
              {/*<img style={{cursor:'pointer'}}  src={"ram2.png"} onClick={()=>this.scrollToDiv('/')}></img>*/}
              <Link href="/" className={styles.logo001}>
                <img id={styles.triiMG} src={"ram8.png"} ></img>
                <img id={styles.logoImg} src={"ram1.png"} onClick={() => this.scrollToDiv('/')}></img>
                <div className={styles.logoDiv1}> </div>
                <div className={styles.logoDiv2}>
                  <p className={styles.ramP}>RAM</p>
                  <p className={styles.fantP}>Fantasy Tournaments</p>
                </div>

              </Link>
              {/*<div className={styles.logoCont0}><div className={styles.logoCont}>
                   <img style={{cursor:'pointer'}}  src={"ram1.png"} onClick={()=>this.scrollToDiv('/')}></img>
                   <div className={styles.logoDiv1}> </div>
                   <div className={styles.logoDiv2}>
                     <p className={styles.ramP}>RAM</p>
                     <p className={styles.fantP}>Fantasy Tournaments</p>
                     </div>
                   </div>
                   <img style={{cursor:'pointer'}} className={styles.triiMG}  src={"ram3.png"} onClick={()=>this.scrollToDiv('/')}></img>
                   </div>*/}
              {/*<Link href="/" style={{textDecoration:'none'}}><p className={styles.logoP}>HURU<span>TEC</span></p></Link>*/}
              {/*<img style={{cursor:'pointer'}}  src={"logo.png"} onClick={()=>this.scrollToDiv('/')}></img>*/}
              <div className={styles.navMain}>
                <div className={styles.navDiv3}>
                  <Link href="/" className={styles.navMainLi}>HOME</Link>
                  {/*<Link href="/about" className={styles.navMainLi}>ABOUT US</Link>*/}
                  <Link href="/events" className={styles.navMainLi}>EVENT SCORES</Link>
                  {/*<Link href="/"   className={styles.navMainLi}>HOW TO PLAY</Link>
                  <Link href="/leaderboard" className={styles.navMainLi}>LEADERBOARD</Link>*/}
                  <Link href="/community" passHref className={styles.navMainLi}>COMMUNITY</Link>
                </div>
              </div>
              <div className={styles.logDiv}>
                 <div className={styles.logDmesoDiv} onClick={() => this.setState({ showAddFriends: true, showMessages: false, showChats: false })}>
                  <div className={styles.logDmesoDiv2}>
                    {this.state.showFriendsNot ? <p>1</p> : null}
                    <BsPersonFillAdd size={24} className={styles.mesoIc} />
                  </div></div>
                  {this.state.myFlocks.length > 0 ?
                  <div className={styles.logDmesoDiv} title='Share your flock invite link' onClick={() => this.setState({ showFlockLinks: true })}>
                  <div className={styles.logDmesoDiv2}>
                    <FaShareAlt size={20} className={styles.mesoIc} />
                  </div></div> : null}
                  <div className={styles.logDmesoDiv} onClick={() => this.setState({ showMessages: false, showChats: true })}>
                  <div className={styles.logDmesoDiv2}>
                    {this.state.showMessageNot ? <p>1</p> : null}
                    <AiFillMessage className={styles.mesoIc} />
                  </div></div>
                <div className={styles.logDmesoDiv3} style={{ marginRight: 10, cursor: 'pointer' }} onClick={() => Router.push('/profile')}>
                  <IoPersonCircle size={40} className={styles.mesoIc} style={{ color: '#9f9fb6ff' }} />
                </div>
                {/*<Link href="/" className={styles.talkDiv}>LOG IN</Link>
                <Link href="/" className={styles.talkDiv1}>SIGN UP</Link>*/}
                {this.state.isLogged ? <button className={styles.logOutBtn} onClick={() => this.signOut()}>LOG OUT</button> :
                  <button className={styles.talkDiv1} onClick={() => this.setState({ openLogInModal: !this.state.openLogInModal })}>LOG IN</button>}
              </div>

              {/*<Link href="/#CONTACTS" className={styles.talkDiv}>
                 <p>Lets Talk</p>
                 <FaRegMessage />
                </Link>*/}
            </div>
            {this.state.openAccDiv ? <MdClose className={styles.optionsIcon} size={40} onClick={() => this.closeTheAcDiv()} /> :
              <FaBars className={styles.optionsIcon} size={30} onClick={() => this.openTheAcDiv()} />}
          </div>
          {this.state.openAccDiv ? <div className={styles.optionsDiv}>
            <Link href="/" onClick={() => this.closeTheAcDiv()} className={styles.optionsDivLi}>HOME</Link>
            {/*<Link href="/about" onClick={() => this.closeTheAcDiv()} className={styles.optionsDivLi}>ABOUT US</Link>*/}
            <Link href="/events" onClick={() => this.closeTheAcDiv()} className={styles.optionsDivLi}>EVENT SCORES</Link>
            {/*} <Link href="/leaderboard" onClick={() => this.closeTheAcDiv()} className={styles.optionsDivLi}>LEADERBOARD</Link>*/}
            <Link href="/community" onClick={() => this.closeTheAcDiv()} className={styles.optionsDivLi}>COMMUNITY</Link>
            {/*<Link href="/"onClick={()=>this.closeTheAcDiv()} className={styles.talkDiv2}>LOG IN</Link>
                <Link href="/"onClick={()=>this.closeTheAcDiv()} className={styles.talkDiv3}>SIGN UP</Link>*/}
            <Link href="/profile" onClick={() => this.closeTheAcDiv()} className={styles.optionsDivLi}>USER PROFILE</Link>
            {this.state.isLogged ? <Link href="/" onClick={() => this.signOut()} className={styles.logOutL}>LOG OUT</Link> :
              <Link href="/" onClick={() => this.setState({ openLogInModal: !this.state.openLogInModal })} className={styles.talkDiv3}>LOG IN</Link>}

          </div> : null}
          <ToastContainer />
          {this.state.isLogged && this.state.showEventCreator ? <div className={styles.flockDiv} >
            <div className={styles.flockDiv1} >
              <p className={styles.flockDivP1} onClick={() => this.setState({ createLeagueModal: true })}>Create Flock & invite your friends</p>
              {this.state.myFlocks.length > 0 ?
                <span className={styles.flockShareIcon} title='Share your flock invite link' onClick={() => this.setState({ showFlockLinks: true })}>
                  <FaShareAlt className={styles.flockShareSvg} />
                  <span className={styles.flockShareText}>Share my flock</span>
                </span> : null}
              {/* the same dialog is also reachable from the share icon in the top icon row */}
              {/*<p className={styles.flockDivP2}>Invite Your Friends</p>*/}
            </div>
            <div className={styles.flockDiv2}>
              {/*<p>UFC Summer Series…starting on May 10th for 3 events in May and June!</p>*/}
              {/*<TypeAnimation
      sequence={[
        'Events News:',
        1000,
        theNotification,
        1000,
        
      ]}
      wrapper="span"
      speed={50}
      className={styles.typeP}
      repeat={Infinity}
    />*/}
              {theNotification.length > 1 ? this.theTypeAnimation('Events News:', theNotification) : null}
            </div>
          </div> : null}

          {new Date().getTime() > this.state.countdownStart && new Date().getTime() < this.state.countdownStop ? <div className={styles.flockDiv} style={{ backgroundColor: '#fff' }}><div className={styles.theCountDiv}><p>March Madness Countdown</p><Countdown date={this.state.countdownStop} className={styles.theCount} /></div></div> : null}

        </div>
        {this.state.openLogInModal ? <div className={styles.logInModal} onClick={() => this.setState({ openLogInModal: false })}>
          <LogIn onClick={() => this.handleChildClick} />
        </div> : null}
        {this.state.progress ? <ProgressBar message='Logging Out' /> : null}
        {this.state.isLogged && this.state.showFlockLinks ? <div className={styles.createLeagueModal} onClick={e => e.currentTarget === e.target && this.setState({ showFlockLinks: false })}>
          <div className={styles.flockLinkBox}>
            <div className={styles.flockLinkHead}>
              <p className={styles.flockLinkTitle}>Share your flock</p>
              <span className={styles.flockLinkClose} onClick={() => this.setState({ showFlockLinks: false })}>{'×'}</span>
            </div>
            <p className={styles.flockLinkIntro}>Send this link to anyone you want to join you. They tap it, confirm, and they are in your flock.</p>
            {this.state.myFlocks.map((item, index) =>
              <div className={styles.flockLinkRow} key={index}>
                <p className={styles.flockLinkName}>{item.name}</p>
                <p className={styles.flockLinkEvent}>{item.title}</p>
                <p className={styles.flockLinkUrl}>{item.link}</p>
                <button className={styles.flockLinkBtn} onClick={() => this.copyFlockLink(item)}>{this.state.copiedFlock === item.eventId ? 'Copied!' : 'Copy link'}</button>
              </div>
            )}
          </div>
        </div> : null}
        {this.state.isLogged && this.state.createLeagueModal ? <div className={styles.createLeagueModal} onClick={e => e.currentTarget === e.target && this.setState({ createLeagueModal: false })} ><CreateLeagueModal onClick={this.handleChildClick} /></div> : null}
        {this.state.isLogged && this.state.showChats ? <div className={styles.chatModal} onClick={() => this.setState({ showChats: false })}><Chats onClick={this.handleChatsClick} theData={this.state.theData} from={this.state.from} /></div> : null}
        {this.state.isLogged && this.state.showMessages ? <div className={styles.chatModal} onClick={() => this.setState({ showMessages: false })}><Messages onClick={this.handleChatsClick} theData={this.state.theData} from={this.state.from} /></div> : null}
        {this.state.isLogged && this.state.showAdminMessages ? <div className={styles.chatModal} onClick={() => this.setState({ showAdminMessages: false })}><AdminMessages onClick={this.handleChatsClick} /></div> : null}
        {this.state.isLogged && this.state.showFriends ? <div className={styles.chatModal} onClick={() => this.setState({ showFriends: false })}><Friends onClick={this.handleChatsClick} /></div> : null}
        {this.state.isLogged && this.state.showAddFriends ? <div className={styles.chatModal} onClick={() => this.setState({ showAddFriends: false })}><AddFriends onClick={this.handleChatsClick} /></div> : null}
      </>
    )
  }
}
export default NavBar
